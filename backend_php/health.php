<?php
/**
 * Chequeo de conectividad MySQL para el panel de administración
 */

require_once __DIR__ . '/db.php';

try {
    $productsCount = (int)$pdo->query('SELECT COUNT(*) FROM productos')->fetchColumn();
    $categoriesCount = (int)$pdo->query('SELECT COUNT(*) FROM categorias')->fetchColumn();
    send_json([
        'success' => true,
        'databaseId' => $db_name,
        'productsCount' => $productsCount,
        'categoriesCount' => $categoriesCount,
    ]);
} catch (Throwable $e) {
    error_log('Health check error: ' . $e->getMessage());
    send_json([
        'success' => false,
        'databaseId' => $db_name,
        'productsCount' => 0,
        'categoriesCount' => 0,
        'error' => 'Error al consultar las tablas MySQL. ¿Importaste schema.sql?',
    ], 500);
}
