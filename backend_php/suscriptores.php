<?php
/**
 * API REST de Suscriptores Newsletter para Thunder 3D (MySQL)
 * POST público | GET requiere admin
 */

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($method) {
    case 'GET':
        require_admin_auth();
        $stmt = $pdo->query('SELECT id, email, clientTimestamp, created_at FROM suscriptores ORDER BY created_at DESC LIMIT 1000');
        send_json(['success' => true, 'data' => $stmt->fetchAll()]);
        break;

    case 'POST':
        $input = read_json_body();
        $email = strtolower(substr(trim((string)($input['email'] ?? '')), 0, 200));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            send_json(['success' => false, 'error' => 'Ingresá un email válido'], 400);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO suscriptores (email, clientTimestamp) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE clientTimestamp = VALUES(clientTimestamp)'
        );
        $stmt->execute([$email, gmdate('c')]);
        send_json(['success' => true], 201);
        break;

    default:
        send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}
