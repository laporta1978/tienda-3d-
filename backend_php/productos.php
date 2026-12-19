<?php
/**
 * API REST de Productos para Thunder 3D (MySQL)
 * GET público | POST, PUT, PATCH, DELETE requieren autenticación admin
 */

require_once __DIR__ . '/db.php';

function format_product(array $p): array {
    return [
        'id' => (string)$p['id'],
        'name' => (string)($p['name'] ?? 'Producto 3D'),
        'slug' => (string)($p['slug'] ?? $p['id']),
        'category' => (string)($p['category'] ?? 'jarras'),
        'categoryLabel' => (string)($p['categoryLabel'] ?? 'General'),
        'description' => (string)($p['description'] ?? ''),
        'longDescription' => (string)($p['longDescription'] ?? ''),
        'price' => (float)($p['price'] ?? 0),
        'originalPrice' => $p['originalPrice'] !== null ? (float)$p['originalPrice'] : null,
        'isOffer' => (bool)$p['isOffer'],
        'discountPercent' => $p['discountPercent'] !== null ? (float)$p['discountPercent'] : null,
        'image' => (string)($p['image'] ?? ''),
        'additionalImages' => json_decode((string)($p['additionalImages'] ?? '[]'), true) ?: [],
        'rating' => (float)($p['rating'] ?? 5.0),
        'reviewsCount' => (int)($p['reviewsCount'] ?? 1),
        'inStock' => (bool)$p['inStock'],
        'onDemandOnly' => (bool)($p['onDemandOnly'] ?? 0),
        'stockCount' => (int)($p['stockCount'] ?? 10),
        'printMaterial' => (string)($p['printMaterial'] ?? 'PLA+'),
        'dimensions' => (string)($p['dimensions'] ?? ''),
        'printTime' => (string)($p['printTime'] ?? ''),
        'colors' => json_decode((string)($p['colors'] ?? '[]'), true) ?: [],
        'tags' => json_decode((string)($p['tags'] ?? '[]'), true) ?: [],
        'isFeatured' => (bool)$p['isFeatured'],
    ];
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($method) {
    case 'GET':
        if (!empty($_GET['id'])) {
            $stmt = $pdo->prepare('SELECT * FROM productos WHERE id = ? LIMIT 1');
            $stmt->execute([(string)$_GET['id']]);
            $row = $stmt->fetch();
            if (!$row) {
                send_json(['success' => false, 'error' => 'Producto no encontrado'], 404);
            }
            send_json(['success' => true, 'data' => format_product($row)]);
        }

        if (!empty($_GET['category']) && $_GET['category'] !== 'all') {
            $stmt = $pdo->prepare('SELECT * FROM productos WHERE category = ? ORDER BY updated_at DESC, created_at DESC');
            $stmt->execute([(string)$_GET['category']]);
        } else {
            $stmt = $pdo->query('SELECT * FROM productos ORDER BY updated_at DESC, created_at DESC');
        }
        $rows = $stmt->fetchAll();
        send_json(['success' => true, 'data' => array_map('format_product', $rows)]);
        break;

    case 'POST':
        require_admin_auth();
        $input = read_json_body();
        if (empty($input['name']) || !isset($input['price'])) {
            send_json(['success' => false, 'error' => 'Datos incompletos para guardar el producto'], 400);
        }

        $id = safe_id((string)($input['id'] ?? $input['name']), 'producto-3d');
        $name = substr(trim((string)$input['name']), 0, 255);
        $slug = safe_id((string)($input['slug'] ?? $id), 'producto-3d');
        $category = safe_id((string)($input['category'] ?? 'jarras'), 'jarras');
        $categoryLabel = substr(trim((string)($input['categoryLabel'] ?? 'General')), 0, 150);
        $description = (string)($input['description'] ?? '');
        $longDescription = (string)($input['longDescription'] ?? '');
        $price = max(0, (float)$input['price']);
        $originalPrice = isset($input['originalPrice']) && $input['originalPrice'] !== null && $input['originalPrice'] !== '' ? (float)$input['originalPrice'] : null;
        $isOffer = !empty($input['isOffer']) ? 1 : 0;
        $discountPercent = isset($input['discountPercent']) && $input['discountPercent'] !== null && $input['discountPercent'] !== '' ? (float)$input['discountPercent'] : null;
        $image = (string)($input['image'] ?? '');
        if (str_starts_with($image, 'blob:')) {
            $image = '';
        }
        $additionalImages = is_array($input['additionalImages'] ?? null)
            ? array_values(array_filter($input['additionalImages'], fn($u) => is_string($u) && !str_starts_with($u, 'blob:')))
            : [];
        $rating = min(5, max(0, (float)($input['rating'] ?? 5.0)));
        $reviewsCount = max(0, (int)($input['reviewsCount'] ?? 1));
        $inStock = isset($input['inStock']) ? ($input['inStock'] ? 1 : 0) : 1;
        $onDemandOnly = !empty($input['onDemandOnly']) ? 1 : 0;
        $stockCount = max(0, (int)($input['stockCount'] ?? 10));
        $printMaterial = substr((string)($input['printMaterial'] ?? 'PLA+'), 0, 100);
        $dimensions = substr((string)($input['dimensions'] ?? ''), 0, 120);
        $printTime = substr((string)($input['printTime'] ?? ''), 0, 80);
        $colors = is_array($input['colors'] ?? null) ? $input['colors'] : [];
        $tags = is_array($input['tags'] ?? null) ? $input['tags'] : [];
        $isFeatured = !empty($input['isFeatured']) ? 1 : 0;
        $lastClientSync = gmdate('c');

        $sql = "INSERT INTO productos (
                    id, name, slug, category, categoryLabel, description, longDescription,
                    price, originalPrice, isOffer, discountPercent, image, additionalImages,
                    rating, reviewsCount, inStock, onDemandOnly, stockCount, printMaterial,
                    dimensions, printTime, colors, tags, isFeatured, lastClientSync
                ) VALUES (
                    ?, ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?
                )
                ON DUPLICATE KEY UPDATE
                    name = VALUES(name),
                    slug = VALUES(slug),
                    category = VALUES(category),
                    categoryLabel = VALUES(categoryLabel),
                    description = VALUES(description),
                    longDescription = VALUES(longDescription),
                    price = VALUES(price),
                    originalPrice = VALUES(originalPrice),
                    isOffer = VALUES(isOffer),
                    discountPercent = VALUES(discountPercent),
                    image = VALUES(image),
                    additionalImages = VALUES(additionalImages),
                    rating = VALUES(rating),
                    reviewsCount = VALUES(reviewsCount),
                    inStock = VALUES(inStock),
                    onDemandOnly = VALUES(onDemandOnly),
                    stockCount = VALUES(stockCount),
                    printMaterial = VALUES(printMaterial),
                    dimensions = VALUES(dimensions),
                    printTime = VALUES(printTime),
                    colors = VALUES(colors),
                    tags = VALUES(tags),
                    isFeatured = VALUES(isFeatured),
                    lastClientSync = VALUES(lastClientSync)";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $id, $name, $slug, $category, $categoryLabel, $description, $longDescription,
            $price, $originalPrice, $isOffer, $discountPercent, $image, json_encode($additionalImages, JSON_UNESCAPED_UNICODE),
            $rating, $reviewsCount, $inStock, $onDemandOnly, $stockCount, $printMaterial,
            $dimensions, $printTime, json_encode($colors, JSON_UNESCAPED_UNICODE), json_encode($tags, JSON_UNESCAPED_UNICODE),
            $isFeatured, $lastClientSync
        ]);

        send_json(['success' => true, 'id' => $id, 'message' => 'Producto guardado en MySQL']);
        break;

    case 'PUT':
    case 'PATCH':
        require_admin_auth();
        $id = safe_id((string)($_GET['id'] ?? ''), '');
        $input = read_json_body();
        if ($id === '' && !empty($input['id'])) {
            $id = safe_id((string)$input['id'], '');
        }
        if ($id === '') {
            send_json(['success' => false, 'error' => 'ID de producto requerido'], 400);
        }

        $allowedFields = [
            'name', 'slug', 'category', 'categoryLabel', 'description', 'longDescription',
            'price', 'originalPrice', 'isOffer', 'discountPercent', 'image', 'additionalImages',
            'rating', 'reviewsCount', 'inStock', 'onDemandOnly', 'stockCount', 'printMaterial',
            'dimensions', 'printTime', 'colors', 'tags', 'isFeatured',
        ];
        $jsonFields = ['additionalImages', 'colors', 'tags'];
        $boolFields = ['isOffer', 'inStock', 'onDemandOnly', 'isFeatured'];

        $sets = [];
        $params = [];
        foreach ($allowedFields as $field) {
            if (!array_key_exists($field, $input)) {
                continue;
            }
            $value = $input[$field];
            if ($field === 'image' && is_string($value) && str_starts_with($value, 'blob:')) {
                continue;
            }
            if (in_array($field, $jsonFields, true)) {
                if ($field === 'additionalImages' && is_array($value)) {
                    $value = array_values(array_filter($value, fn($u) => is_string($u) && !str_starts_with($u, 'blob:')));
                }
                $value = json_encode(is_array($value) ? $value : [], JSON_UNESCAPED_UNICODE);
            } elseif (in_array($field, $boolFields, true)) {
                $value = $value ? 1 : 0;
            }
            $sets[] = "`{$field}` = ?";
            $params[] = $value;
        }

        if (empty($sets)) {
            send_json(['success' => false, 'error' => 'Sin campos válidos para actualizar'], 400);
        }

        $sets[] = '`lastClientSync` = ?';
        $params[] = gmdate('c');
        $params[] = $id;

        $stmt = $pdo->prepare('UPDATE productos SET ' . implode(', ', $sets) . ' WHERE id = ?');
        $stmt->execute($params);

        send_json(['success' => true, 'id' => $id, 'message' => 'Producto actualizado en MySQL']);
        break;

    case 'DELETE':
        require_admin_auth();
        if (!empty($_GET['query'])) {
            $term = '%' . trim((string)$_GET['query']) . '%';
            $find = $pdo->prepare('SELECT id FROM productos WHERE name LIKE ? OR id LIKE ? OR slug LIKE ?');
            $find->execute([$term, $term, $term]);
            $ids = array_column($find->fetchAll(), 'id');
            if (!empty($ids)) {
                $placeholders = implode(',', array_fill(0, count($ids), '?'));
                $del = $pdo->prepare("DELETE FROM productos WHERE id IN ({$placeholders})");
                $del->execute($ids);
            }
            send_json(['success' => true, 'deletedCount' => count($ids), 'deletedIds' => $ids]);
        }

        $id = (string)($_GET['id'] ?? '');
        if ($id === '') {
            send_json(['success' => false, 'error' => 'ID no proporcionado'], 400);
        }
        $stmt = $pdo->prepare('DELETE FROM productos WHERE id = ?');
        $stmt->execute([$id]);
        send_json(['success' => true, 'message' => 'Producto eliminado de MySQL']);
        break;

    default:
        send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}
