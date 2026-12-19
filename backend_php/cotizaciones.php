<?php
/**
 * API REST de Cotizaciones a Medida para Thunder 3D (MySQL)
 * GET ?id=... : público (para abrir enlaces ?archivo=<id> enviados por WhatsApp)
 * GET (listado) : requiere admin
 * POST : público (crear cotización)
 */

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($method) {
    case 'GET':
        if (!empty($_GET['id'])) {
            $stmt = $pdo->prepare('SELECT * FROM cotizaciones WHERE id = ? LIMIT 1');
            $stmt->execute([(string)$_GET['id']]);
            $row = $stmt->fetch();
            if (!$row) {
                send_json(['success' => true, 'data' => null]);
            }
            $row['quantity'] = (int)($row['quantity'] ?? 1);
            $row['fileSize'] = $row['fileSize'] !== null ? (int)$row['fileSize'] : null;
            send_json(['success' => true, 'data' => $row]);
        }

        require_admin_auth();
        $stmt = $pdo->query('SELECT * FROM cotizaciones ORDER BY created_at DESC LIMIT 200');
        send_json(['success' => true, 'data' => $stmt->fetchAll()]);
        break;

    case 'POST':
        $input = read_json_body();
        $projectName = substr(trim((string)($input['projectName'] ?? '')), 0, 255);
        if ($projectName === '') {
            send_json(['success' => false, 'error' => 'El nombre del proyecto es obligatorio'], 400);
        }

        $id = generate_doc_id('quote');
        $clientName = substr(trim((string)($input['clientName'] ?? 'Cliente Web')), 0, 150);
        $material = substr(trim((string)($input['material'] ?? 'PLA+')), 0, 120);
        $color = isset($input['color']) ? substr(trim((string)$input['color']), 0, 100) : null;
        $quantity = max(1, (int)($input['quantity'] ?? 1));
        $dimensions = isset($input['dimensions']) ? substr(trim((string)$input['dimensions']), 0, 150) : null;
        $notes = isset($input['notes']) ? (string)$input['notes'] : null;
        $fileName = isset($input['fileName']) ? substr(trim((string)$input['fileName']), 0, 255) : null;
        $fileUrl = isset($input['fileUrl']) ? (string)$input['fileUrl'] : null;
        if ($fileUrl !== null && $fileUrl !== '' && !preg_match('#^https?://#i', $fileUrl)) {
            $fileUrl = null;
        }
        $fileDataUrl = isset($input['fileDataUrl']) ? (string)$input['fileDataUrl'] : null;
        $fileSize = isset($input['fileSize']) ? max(0, (int)$input['fileSize']) : null;
        $fileType = isset($input['fileType']) ? substr((string)$input['fileType'], 0, 150) : null;
        $clientTimestamp = gmdate('c');

        $stmt = $pdo->prepare(
            'INSERT INTO cotizaciones (
                id, clientName, projectName, material, color, quantity, dimensions, notes,
                fileName, fileUrl, fileDataUrl, fileSize, fileType, clientTimestamp
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $id, $clientName, $projectName, $material, $color, $quantity, $dimensions, $notes,
            $fileName, $fileUrl, $fileDataUrl, $fileSize, $fileType, $clientTimestamp
        ]);
        send_json(['success' => true, 'id' => $id], 201);
        break;

    default:
        send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}
