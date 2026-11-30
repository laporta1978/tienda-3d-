<?php
/**
 * Conexión a Base de Datos MySQL con PDO
 * Compatible con Hostinger, cPanel y XAMPP
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

// Responder inmediatamente a peticiones preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ==========================================
// CONFIGURACIÓN DE ACCESO A MYSQL
// ==========================================
// En XAMPP local:
// $db_host = 'localhost';
// $db_user = 'root';
// $db_pass = '';
// $db_name = 'thunder3d_db';

// En Hostinger:
// Coloca el usuario, contraseña y nombre de base de datos creados en el hPanel de Hostinger
$db_host = 'localhost';
$db_name = 'thunder3d_db';
$db_user = 'root'; 
$db_pass = '';

try {
    $pdo = new PDO("mysql:host={$db_host};dbname={$db_name};charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Error de conexión a la base de datos MySQL: ' . $e->getMessage()
    ]);
    exit();
}
