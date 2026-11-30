<?php
/**
 * API REST de Productos para Thunder 3D
 * Métodos soportados: GET, POST, PUT, DELETE
 */

require_once 'db.php';
header('Content-Type: application/json; charset=utf-8');

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Obtener un producto por ID o listar todos
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare("SELECT * FROM productos WHERE id = ?");
            $stmt->execute([$_GET['id']]);
            $producto = $stmt->fetch();
            if ($producto) {
                $producto['inStock'] = (bool)$producto['inStock'];
                $producto['isOffer'] = (bool)$producto['isOffer'];
                $producto['isFeatured'] = (bool)$producto['isFeatured'];
                $producto['additionalImages'] = json_decode($producto['additionalImages'] ?? '[]', true);
                $producto['colors'] = json_decode($producto['colors'] ?? '[]', true);
                $producto['tags'] = json_decode($producto['tags'] ?? '[]', true);
                echo json_encode(['success' => true, 'data' => $producto]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Producto no encontrado']);
            }
        } else {
            // Filtrado opcional por categoría
            if (isset($_GET['category']) && $_GET['category'] !== 'all') {
                $stmt = $pdo->prepare("SELECT * FROM productos WHERE category = ? ORDER BY created_at DESC");
                $stmt->execute([$_GET['category']]);
            } else {
                $stmt = $pdo->query("SELECT * FROM productos ORDER BY created_at DESC");
            }
            $productos = $stmt->fetchAll();
            foreach ($productos as &$p) {
                $p['inStock'] = (bool)$p['inStock'];
                $p['isOffer'] = (bool)$p['isOffer'];
                $p['isFeatured'] = (bool)$p['isFeatured'];
                $p['additionalImages'] = json_decode($p['additionalImages'] ?? '[]', true);
                $p['colors'] = json_decode($p['colors'] ?? '[]', true);
                $p['tags'] = json_decode($p['tags'] ?? '[]', true);
            }
            echo json_encode(['success' => true, 'data' => $productos]);
        }
        break;

    case 'POST':
        // Crear un nuevo producto
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['name']) || !isset($input['price'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Datos incompletos para crear el producto']);
            exit();
        }

        $id = $input['id'] ?? (strtolower(preg_replace('/[^a-z0-9]+/i', '-', trim($input['name']))) . '-' . time());
        $name = trim($input['name']);
        $price = floatval($input['price']);
        $originalPrice = isset($input['originalPrice']) ? floatval($input['originalPrice']) : null;
        $rating = floatval($input['rating'] ?? 5.0);
        $reviewsCount = intval($input['reviewsCount'] ?? 0);
        $category = $input['category'] ?? 'jarras';
        $categoryLabel = $input['categoryLabel'] ?? 'Jarras & Chopps';
        $image = $input['image'] ?? '';
        $additionalImages = json_encode($input['additionalImages'] ?? []);
        $description = $input['description'] ?? '';
        $longDescription = $input['longDescription'] ?? '';
        $inStock = isset($input['inStock']) ? ($input['inStock'] ? 1 : 0) : 1;
        $stockCount = intval($input['stockCount'] ?? 15);
        $printMaterial = $input['printMaterial'] ?? 'PLA+';
        $printTime = $input['printTime'] ?? '4 hs';
        $dimensions = $input['dimensions'] ?? '14 x 8 x 6 cm';
        $colors = json_encode($input['colors'] ?? []);
        $tags = json_encode($input['tags'] ?? []);
        $isOffer = !empty($input['isOffer']) ? 1 : 0;
        $isFeatured = !empty($input['isFeatured']) ? 1 : 0;

        $sql = "INSERT INTO productos (id, name, price, originalPrice, rating, reviewsCount, category, categoryLabel, image, additionalImages, description, longDescription, inStock, stockCount, printMaterial, printTime, dimensions, colors, tags, isOffer, isFeatured)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                name=VALUES(name), price=VALUES(price), originalPrice=VALUES(originalPrice), category=VALUES(category), image=VALUES(image), description=VALUES(description), stockCount=VALUES(stockCount)";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $id, $name, $price, $originalPrice, $rating, $reviewsCount,
            $category, $categoryLabel, $image, $additionalImages, $description,
            $longDescription, $inStock, $stockCount, $printMaterial, $printTime,
            $dimensions, $colors, $tags, $isOffer, $isFeatured
        ]);

        echo json_encode(['success' => true, 'id' => $id, 'message' => 'Producto guardado en MySQL con éxito']);
        break;

    case 'DELETE':
        // Eliminar producto por ID
        $id = $_GET['id'] ?? null;
        if (!$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'ID no proporcionado']);
            exit();
        }
        $stmt = $pdo->prepare("DELETE FROM productos WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true, 'message' => 'Producto eliminado de MySQL']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'error' => 'Método no permitido']);
        break;
}
