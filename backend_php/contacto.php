<?php
/**
 * API REST de Mensajes de Contacto para Thunder 3D (MySQL)
 * POST público | GET requiere admin
 */

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($method) {
    case 'GET':
        require_admin_auth();
        $stmt = $pdo->query('SELECT id, name, email, message, clientTimestamp, created_at FROM contacto ORDER BY created_at DESC LIMIT 200');
        send_json(['success' => true, 'data' => $stmt->fetchAll()]);
        break;

    case 'POST':
        $input = read_json_body();
        $name = substr(trim((string)($input['name'] ?? '')), 0, 150);
        $email = substr(trim((string)($input['email'] ?? '')), 0, 200);
        $message = trim((string)($input['message'] ?? ''));

        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $message === '') {
            send_json(['success' => false, 'error' => 'Completá nombre, email válido y mensaje'], 400);
        }

        $stmt = $pdo->prepare('INSERT INTO contacto (name, email, message, clientTimestamp) VALUES (?, ?, ?, ?)');
        $stmt->execute([$name, $email, $message, gmdate('c')]);
        send_json(['success' => true, 'id' => (string)$pdo->lastInsertId()], 201);
        break;

    default:
        send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}
