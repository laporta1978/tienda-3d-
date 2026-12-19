<?php
/**
 * API REST de Categorías para Thunder 3D (MySQL)
 * GET público | POST, DELETE requieren autenticación admin
 */

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($method) {
    case 'GET':
        $stmt = $pdo->query('SELECT id, name, description, iconName, image, count FROM categorias ORDER BY name ASC');
        $rows = $stmt->fetchAll();
        $data = array_map(fn($c) => [
            'id' => (string)$c['id'],
            'name' => (string)$c['name'],
            'description' => (string)($c['description'] ?? ''),
            'iconName' => (string)($c['iconName'] ?? 'Sparkles'),
            'image' => (string)($c['image'] ?? ''),
            'count' => (int)($c['count'] ?? 0),
        ], $rows);
        send_json(['success' => true, 'data' => $data]);
        break;

    case 'POST':
        require_admin_auth();
        $input = read_json_body();
        if (empty($input['id']) || empty($input['name'])) {
            send_json(['success' => false, 'error' => 'Datos incompletos de categoría'], 400);
        }

        $id = safe_id((string)$input['id'], 'categoria');
        $name = substr(trim((string)$input['name']), 0, 150);
        $description = (string)($input['description'] ?? '');
        $iconName = substr((string)($input['iconName'] ?? $input['icon'] ?? 'Sparkles'), 0, 60);
        $image = (string)($input['image'] ?? '');
        $count = max(0, (int)($input['count'] ?? $input['itemCount'] ?? 0));

        $stmt = $pdo->prepare(
            'INSERT INTO categorias (id, name, description, iconName, image, count)
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               name = VALUES(name),
               description = VALUES(description),
               iconName = VALUES(iconName),
               image = VALUES(image),
               count = VALUES(count)'
        );
        $stmt->execute([$id, $name, $description, $iconName, $image, $count]);
        send_json(['success' => true, 'id' => $id, 'message' => 'Categoría guardada en MySQL']);
        break;

    case 'DELETE':
        require_admin_auth();
        $id = (string)($_GET['id'] ?? '');
        if ($id === '') {
            send_json(['success' => false, 'error' => 'ID no proporcionado'], 400);
        }
        $stmt = $pdo->prepare('DELETE FROM categorias WHERE id = ?');
        $stmt->execute([$id]);
        send_json(['success' => true, 'message' => 'Categoría eliminada de MySQL']);
        break;

    default:
        send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}
