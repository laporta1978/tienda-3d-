<?php
/**
 * Login de Administrador para Thunder 3D (emite token Bearer firmado)
 * Método: POST { "password": "..." }
 */

require_once __DIR__ . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}

if (
    $admin_password_hash === '' ||
    $token_secret === '' ||
    str_starts_with($token_secret, 'CAMBIAR_')
) {
    send_json([
        'success' => false,
        'error' => 'Configurá admin_password_hash y token_secret en api/config.php.',
    ], 503);
}

$input = read_json_body();
$password = (string)($input['password'] ?? '');

if ($password === '' || !password_verify($password, $admin_password_hash)) {
    send_json(['success' => false, 'error' => 'Contraseña incorrecta'], 401);
}

$token = create_admin_token($token_secret, 43200); // 12 horas
send_json([
    'success' => true,
    'token' => $token,
    'expiresIn' => 43200,
]);
