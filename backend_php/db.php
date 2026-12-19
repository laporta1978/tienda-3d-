<?php
/**
 * Conexión PDO a MySQL y utilidades compartidas de la API REST de Thunder 3D
 * Compatible con Hostinger, cPanel y XAMPP (PHP 8.0+)
 */

declare(strict_types=1);

$configPath = __DIR__ . '/config.php';
$config = file_exists($configPath) ? require $configPath : [];

$db_host = getenv('DB_HOST') ?: ($config['db_host'] ?? 'localhost');
$db_name = getenv('DB_NAME') ?: ($config['db_name'] ?? 'thunder3d_db');
$db_user = getenv('DB_USER') ?: ($config['db_user'] ?? 'root');
$db_pass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : ($config['db_pass'] ?? '');
$token_secret = getenv('ADMIN_TOKEN_SECRET') ?: ($config['token_secret'] ?? '');
$admin_password_hash = getenv('ADMIN_PASSWORD_HASH') ?: ($config['admin_password_hash'] ?? '');
$public_base_url = rtrim(getenv('PUBLIC_BASE_URL') ?: ($config['public_base_url'] ?? ''), '/');
$allowed_origins = $config['allowed_origins'] ?? [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
];

// Configurar CORS seguro (mismo dominio o lista permitida)
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($requestOrigin !== '') {
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $sameOrigin = $host !== '' ? "{$scheme}://{$host}" : '';
    if ($requestOrigin === $sameOrigin || in_array($requestOrigin, $allowed_origins, true)) {
        header("Access-Control-Allow-Origin: {$requestOrigin}");
        header('Vary: Origin');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    }
}

header('X-Content-Type-Options: nosniff');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit();
}

function send_json(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit();
}

function read_json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function get_bearer_token(): string {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($auth === '' && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        foreach ($headers as $k => $v) {
            if (strtolower($k) === 'authorization') {
                $auth = (string)$v;
                break;
            }
        }
    }
    if (preg_match('/^Bearer\s+(\S+)$/i', trim($auth), $matches)) {
        return $matches[1];
    }
    return '';
}

function create_admin_token(string $secret, int $ttlSeconds = 43200): string {
    $payload = base64_encode(json_encode([
        'role' => 'admin',
        'iat' => time(),
        'exp' => time() + $ttlSeconds,
    ]));
    $sig = hash_hmac('sha256', $payload, $secret);
    return rtrim(strtr($payload, '+/', '-_'), '=') . '.' . $sig;
}

function verify_admin_token(string $token, string $secret): bool {
    if ($token === '' || $secret === '' || str_starts_with($secret, 'CAMBIAR_')) {
        return false;
    }
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return false;
    }
    [$b64, $sig] = $parts;
    $padded = strtr($b64, '-_', '+/');
    $mod = strlen($padded) % 4;
    if ($mod > 0) {
        $padded .= str_repeat('=', 4 - $mod);
    }
    $expected = hash_hmac('sha256', $padded, $secret);
    if (!hash_equals($expected, $sig)) {
        return false;
    }
    $data = json_decode(base64_decode($padded) ?: '', true);
    if (!is_array($data) || ($data['role'] ?? '') !== 'admin') {
        return false;
    }
    return isset($data['exp']) && intval($data['exp']) >= time();
}

function require_admin_auth(): void {
    global $token_secret;
    if ($token_secret === '' || str_starts_with($token_secret, 'CAMBIAR_')) {
        send_json([
            'success' => false,
            'error' => 'Configurá token_secret y admin_password_hash en api/config.php para habilitar acciones de administrador.',
        ], 503);
    }
    $token = get_bearer_token();
    if (!verify_admin_token($token, $token_secret)) {
        send_json(['success' => false, 'error' => 'No autorizado. Iniciá sesión como administrador.'], 401);
    }
}

function get_public_base_url(): string {
    global $public_base_url;
    if ($public_base_url !== '') {
        return $public_base_url;
    }
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    return "{$scheme}://{$host}";
}

function safe_id(string $raw, string $fallback = 'item'): string {
    $clean = strtolower(trim($raw));
    $clean = preg_replace('/[^a-z0-9_-]+/', '-', $clean) ?? '';
    $clean = trim($clean, '-');
    return $clean !== '' ? substr($clean, 0, 120) : $fallback . '-' . bin2hex(random_bytes(4));
}

function generate_doc_id(string $prefix = 'id'): string {
    return $prefix . '_' . time() . '_' . bin2hex(random_bytes(4));
}

try {
    $pdo = new PDO(
        "mysql:host={$db_host};dbname={$db_name};charset=utf8mb4",
        $db_user,
        $db_pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    error_log('MySQL connection error: ' . $e->getMessage());
    send_json([
        'success' => false,
        'error' => 'No se pudo conectar a la base de datos MySQL. Verificá api/config.php.',
    ], 500);
}
