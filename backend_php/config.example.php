<?php
/**
 * Copiá este archivo como "config.php" en tu carpeta public_html/api/ de Hostinger
 * y completá tus credenciales reales de MySQL y seguridad.
 * NUNCA subas config.php con contraseñas reales a un repositorio público.
 */

return [
    // Datos de conexión MySQL (Hostinger hPanel -> Bases de datos MySQL)
    'db_host' => 'localhost',
    'db_name' => 'u123456789_thunder3d',
    'db_user' => 'u123456789_usuario',
    'db_pass' => 'CAMBIAR_POR_TU_CONTRASENA_MYSQL',

    // Orígenes permitidos para CORS (separados por coma o array)
    // En producción reemplazá por tu dominio exacto: ['https://tudominio.com', 'https://www.tudominio.com']
    'allowed_origins' => [
        'http://localhost:3000',
        'http://localhost:5173',
        'http://127.0.0.1:3000',
    ],

    // Clave secreta para firmar tokens de sesión del panel admin (mínimo 32 caracteres aleatorios)
    // Podés generarla en PHP con: bin2hex(random_bytes(32))
    'token_secret' => 'CAMBIAR_POR_UNA_CLAVE_ALEATORIA_DE_64_CARACTERES',

    // Hash bcrypt de la contraseña del administrador del panel
    // Podés generarlo con: php -r "echo password_hash('TU_CLAVE_SEGURA', PASSWORD_BCRYPT);"
    'admin_password_hash' => '',

    // URL pública base para construir enlaces de descarga de archivos subidos
    // Ejemplo: 'https://tudominio.com' (si lo dejás vacío se detecta automáticamente)
    'public_base_url' => '',
];
