<?php
/**
 * API REST de Órdenes / Pedidos para Thunder 3D (MySQL)
 * GET ?orderNumber=TH-... : público (seguimiento por código)
 * GET (listado completo), PUT/PATCH (cambiar estado), DELETE : requieren admin
 * POST : público (crear pedido desde carrito/checkout)
 */

require_once __DIR__ . '/db.php';

$allowedStatuses = ['pendiente', 'en_produccion', 'enviado', 'entregado'];

function format_order(array $o): array {
    return [
        'id' => (string)$o['id'],
        'orderNumber' => (string)$o['orderNumber'],
        'customer' => json_decode((string)($o['customer'] ?? '{}'), true) ?: [],
        'items' => json_decode((string)($o['items'] ?? '[]'), true) ?: [],
        'subtotal' => (float)($o['subtotal'] ?? 0),
        'discount' => (float)($o['discount'] ?? 0),
        'shippingCost' => (float)($o['shippingCost'] ?? 0),
        'total' => (float)($o['total'] ?? 0),
        'paymentMethod' => (string)($o['paymentMethod'] ?? 'A coordinar'),
        'status' => (string)($o['status'] ?? 'en_produccion'),
        'clientTimestamp' => (string)($o['clientTimestamp'] ?? ''),
        'createdAt' => (string)($o['created_at'] ?? ''),
    ];
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($method) {
    case 'GET':
        if (!empty($_GET['orderNumber'])) {
            $clean = strtoupper(ltrim(trim((string)$_GET['orderNumber']), '#'));
            $withHash = '#' . $clean;
            $stmt = $pdo->prepare('SELECT * FROM ordenes WHERE UPPER(orderNumber) = ? OR UPPER(orderNumber) = ? LIMIT 1');
            $stmt->execute([$clean, $withHash]);
            $row = $stmt->fetch();
            if (!$row) {
                send_json(['success' => true, 'data' => null]);
            }
            send_json(['success' => true, 'data' => format_order($row)]);
        }

        require_admin_auth();
        $stmt = $pdo->query('SELECT * FROM ordenes ORDER BY created_at DESC LIMIT 500');
        $rows = $stmt->fetchAll();
        send_json(['success' => true, 'data' => array_map('format_order', $rows)]);
        break;

    case 'POST':
        $input = read_json_body();
        $orderNumber = substr(trim((string)($input['orderNumber'] ?? '')), 0, 40);
        if ($orderNumber === '' || !isset($input['customer']) || !is_array($input['customer'])) {
            send_json(['success' => false, 'error' => 'Datos de orden incompletos'], 400);
        }

        $id = generate_doc_id('ord');
        $customer = json_encode($input['customer'], JSON_UNESCAPED_UNICODE);
        $items = json_encode(is_array($input['items'] ?? null) ? $input['items'] : [], JSON_UNESCAPED_UNICODE);
        $subtotal = max(0, (float)($input['subtotal'] ?? 0));
        $discount = max(0, (float)($input['discount'] ?? 0));
        $shippingCost = max(0, (float)($input['shippingCost'] ?? 0));
        $total = max(0, (float)($input['total'] ?? 0));
        $paymentMethod = substr(trim((string)($input['paymentMethod'] ?? 'A coordinar')), 0, 120);
        $status = 'en_produccion';
        $clientTimestamp = substr((string)($input['clientTimestamp'] ?? $input['date'] ?? gmdate('c')), 0, 80);

        $stmt = $pdo->prepare(
            'INSERT INTO ordenes (id, orderNumber, customer, items, subtotal, discount, shippingCost, total, paymentMethod, status, clientTimestamp)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $id, $orderNumber, $customer, $items, $subtotal, $discount,
            $shippingCost, $total, $paymentMethod, $status, $clientTimestamp
        ]);
        send_json(['success' => true, 'id' => $id, 'orderNumber' => $orderNumber], 201);
        break;

    case 'PUT':
    case 'PATCH':
        require_admin_auth();
        $id = (string)($_GET['id'] ?? '');
        $input = read_json_body();
        if ($id === '' && !empty($input['id'])) {
            $id = (string)$input['id'];
        }
        $status = (string)($input['status'] ?? '');
        if ($id === '' || !in_array($status, $allowedStatuses, true)) {
            send_json(['success' => false, 'error' => 'ID o estado inválido'], 400);
        }

        $stmt = $pdo->prepare('UPDATE ordenes SET status = ? WHERE id = ?');
        $stmt->execute([$status, $id]);
        send_json(['success' => true, 'id' => $id, 'status' => $status]);
        break;

    case 'DELETE':
        require_admin_auth();
        $id = (string)($_GET['id'] ?? '');
        if ($id === '') {
            send_json(['success' => false, 'error' => 'ID no proporcionado'], 400);
        }
        $stmt = $pdo->prepare('DELETE FROM ordenes WHERE id = ?');
        $stmt->execute([$id]);
        send_json(['success' => true, 'message' => 'Orden eliminada de MySQL']);
        break;

    default:
        send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}
