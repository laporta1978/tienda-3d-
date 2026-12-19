<?php
/**
 * API REST de Reseñas / Testimonios para Thunder 3D (MySQL)
 */

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($method) {
    case 'GET':
        $stmt = $pdo->query('SELECT * FROM resenas ORDER BY created_at DESC LIMIT 50');
        $rows = $stmt->fetchAll();
        $data = array_map(fn($r) => [
            'id' => (string)$r['id'],
            'name' => (string)($r['name'] ?? 'Cliente Verificado'),
            'role' => (string)($r['role'] ?? 'Cliente Verificado'),
            'city' => (string)($r['city'] ?? 'Buenos Aires'),
            'avatar' => (string)($r['avatar'] ?? ''),
            'rating' => (int)($r['rating'] ?? 5),
            'comment' => (string)($r['comment'] ?? ''),
            'purchasedProduct' => (string)($r['purchasedProduct'] ?? 'Pieza 3D Personalizada'),
            'productImage' => (string)($r['productImage'] ?? ''),
            'highlightTag' => (string)($r['highlightTag'] ?? 'Reseña de la Comunidad'),
            'date' => (string)($r['dateLabel'] ?? 'Recién publicado'),
            'verifiedPurchase' => (bool)$r['verifiedPurchase'],
            'featured' => (bool)$r['featured'],
        ], $rows);
        send_json(['success' => true, 'data' => $data]);
        break;

    case 'POST':
        $input = read_json_body();
        $name = substr(trim((string)($input['name'] ?? '')), 0, 150);
        $comment = trim((string)($input['comment'] ?? ''));
        $rating = (int)($input['rating'] ?? 5);
        if ($name === '' || $comment === '' || $rating < 1 || $rating > 5) {
            send_json(['success' => false, 'error' => 'Datos de reseña inválidos'], 400);
        }

        $id = generate_doc_id('rev');
        $role = substr((string)($input['role'] ?? 'Cliente Verificado'), 0, 120);
        $city = substr((string)($input['city'] ?? 'Buenos Aires'), 0, 120);
        $avatar = substr((string)($input['avatar'] ?? ''), 0, 500);
        $purchasedProduct = substr((string)($input['purchasedProduct'] ?? 'Pieza 3D Personalizada'), 0, 200);
        $productImage = substr((string)($input['productImage'] ?? ''), 0, 500);
        $highlightTag = substr((string)($input['highlightTag'] ?? 'Reseña de la Comunidad'), 0, 120);
        $dateLabel = substr((string)($input['date'] ?? 'Recién publicado'), 0, 80);
        $verified = !isset($input['verifiedPurchase']) || $input['verifiedPurchase'] ? 1 : 0;
        $featured = !empty($input['featured']) ? 1 : 0;

        $stmt = $pdo->prepare(
            'INSERT INTO resenas (
                id, name, role, city, avatar, rating, comment, purchasedProduct,
                productImage, highlightTag, dateLabel, verifiedPurchase, featured, clientTimestamp
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $id, $name, $role, $city, $avatar, $rating, $comment, $purchasedProduct,
            $productImage, $highlightTag, $dateLabel, $verified, $featured, gmdate('c')
        ]);
        send_json(['success' => true, 'id' => $id], 201);
        break;

    default:
        send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}
