<?php
/**
 * Subida segura de imágenes de productos y archivos de cotización a Hostinger (public_html/uploads/)
 * POST multipart/form-data con campo "file" y opcional "folder" ("products" | "quotes")
 */

require_once __DIR__ . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    send_json(['success' => false, 'error' => 'Método no permitido'], 405);
}

$folder = ($_POST['folder'] ?? 'quotes') === 'products' ? 'products' : 'quotes';
if ($folder === 'products') {
    require_admin_auth();
}

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    send_json(['success' => false, 'error' => 'No se recibió ningún archivo'], 400);
}

$file = $_FILES['file'];
if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    send_json(['success' => false, 'error' => 'Error al subir el archivo'], 400);
}

$maxBytes = $folder === 'products' ? 8 * 1024 * 1024 : 25 * 1024 * 1024;
$size = (int)($file['size'] ?? 0);
if ($size <= 0 || $size > $maxBytes) {
    send_json(['success' => false, 'error' => 'Tamaño de archivo fuera de límite'], 400);
}

$originalName = basename((string)($file['name'] ?? 'archivo'));
$ext = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

$allowedExt = $folder === 'products'
    ? ['jpg', 'jpeg', 'png', 'webp']
    : ['stl', 'obj', 'step', 'stp', '3mf', 'jpg', 'jpeg', 'png', 'webp', 'pdf'];

if (!in_array($ext, $allowedExt, true)) {
    send_json(['success' => false, 'error' => 'Tipo de archivo no permitido'], 400);
}

// Verificar que las imágenes sean imágenes reales
if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) {
    $imgInfo = @getimagesize((string)$file['tmp_name']);
    if ($imgInfo === false) {
        send_json(['success' => false, 'error' => 'La imagen enviada no es válida'], 400);
    }
}

$baseUploadsDir = realpath(__DIR__ . '/..') . DIRECTORY_SEPARATOR . 'uploads';
$targetDir = $baseUploadsDir . DIRECTORY_SEPARATOR . $folder;
if (!is_dir($targetDir) && !mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
    send_json(['success' => false, 'error' => 'No se pudo crear el directorio de subida'], 500);
}

$realBaseUploads = realpath($baseUploadsDir);
$realTargetDir = realpath($targetDir);
if ($realBaseUploads === false || $realTargetDir === false || !str_starts_with($realTargetDir, $realBaseUploads . DIRECTORY_SEPARATOR)) {
    send_json(['success' => false, 'error' => 'Ruta de almacenamiento inválida'], 500);
}

$safeFileName = date('Ymd_His') . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
$destPath = $realTargetDir . DIRECTORY_SEPARATOR . $safeFileName;

if (!move_uploaded_file((string)$file['tmp_name'], $destPath)) {
    send_json(['success' => false, 'error' => 'No se pudo guardar el archivo en el servidor'], 500);
}

@chmod($destPath, 0644);
$publicUrl = get_public_base_url() . '/uploads/' . $folder . '/' . $safeFileName;

send_json([
    'success' => true,
    'url' => $publicUrl,
    'fileName' => $safeFileName,
    'size' => $size,
]);
