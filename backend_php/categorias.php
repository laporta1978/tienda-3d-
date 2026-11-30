<?php
/**
 * API REST de Categorías para Thunder 3D
 */

require_once 'db.php';
header('Content-Type: application/json; charset=utf-8');

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT * FROM categorias ORDER BY name ASC");
        $categorias = $stmt->fetchAll();
        echo json_encode(['success' => true, 'data' => $categorias]);
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['id']) || empty($input['name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Datos incompletos de categoría']);
            exit();
        }

        $stmt = $pdo->prepare("INSERT INTO categorias (id, name, description, icon, image, itemCount)
                               VALUES (?, ?, ?, ?, ?, ?)
                               ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description), image=VALUES(image)");
        $stmt->execute([
            $input['id'],
            $input['name'],
            $input['description'] ?? '',
            $input['icon'] ?? 'Layers',
            $input['image'] ?? '',
            intval($input['itemCount'] ?? 0)
        ]);

        echo json_encode(['success' => true, 'message' => 'Categoría guardada en MySQL']);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if (!$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'ID no proporcionado']);
            exit();
        }
        $stmt = $pdo->prepare("DELETE FROM categorias WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true, 'message' => 'Categoría eliminada de MySQL']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'error' => 'Método no permitido']);
        break;
}
