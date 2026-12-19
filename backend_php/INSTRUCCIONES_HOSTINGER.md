# Guía de Migración de Firebase a MySQL en Hostinger (Thunder 3D)

Esta carpeta contiene todo el backend PHP + MySQL listo para subir a **Hostinger** (o probar en local con **XAMPP**).

---

## Paso 1: Exportar tus datos actuales desde Firebase (`tienda1`)
1. Abrí el **Panel de Administración** de tu tienda actual.
2. En la barra superior de herramientas de base de datos, hacé clic en **«Exportar SQL (MySQL)»**.
3. Se descargará un archivo `thunder3d_migracion_mysql_AAAA-MM-DD.sql` con tus **categorías, productos, pedidos, cotizaciones a medida y reseñas**.

*(Los mensajes de contacto y suscriptores tienen lectura privada en Firebase, por lo que no se incluyen automáticamente desde el navegador.)*

---

## Paso 2: Crear la base de datos e importar las tablas en Hostinger
1. Entrá a **hPanel de Hostinger** → **Bases de datos MySQL**.
2. Creá una base de datos nueva (ej: `u123456789_thunder3d`), un usuario y una contraseña segura.
3. Abrí **phpMyAdmin**, seleccioná la base de datos recién creada y andá a **Importar**:
   - **Primero** importá `backend_php/schema.sql` (crea las 7 tablas completas).
   - **Después** importá el archivo `thunder3d_migracion_mysql_AAAA-MM-DD.sql` que descargaste en el Paso 1.

---

## Paso 3: Subir la API PHP y configurar `config.php`
1. En el Administrador de Archivos de Hostinger, dentro de `public_html/`, creá una carpeta llamada **`api/`**.
2. Subí allí todos estos archivos de `backend_php/`:
   - `.htaccess` (protege `config.php` y `schema.sql`)
   - `db.php`, `login.php`, `health.php`
   - `productos.php`, `categorias.php`, `ordenes.php`, `cotizaciones.php`, `resenas.php`, `contacto.php`, `suscriptores.php`, `upload.php`
   - `config.example.php` (renombralo a **`config.php`**)
3. Editá **`public_html/api/config.php`** con:
   - `db_host`, `db_name`, `db_user`, `db_pass` de Hostinger.
   - `allowed_origins`: tu dominio exacto (ej: `['https://tudominio.com', 'https://www.tudominio.com']`).
   - `token_secret`: una cadena aleatoria larga (64 caracteres).
   - `admin_password_hash`: hash bcrypt de tu contraseña de administrador (podés generarlo en SSH/terminal con `php -r "echo password_hash('TU_CLAVE', PASSWORD_BCRYPT);"`).
   - `public_base_url`: `'https://tudominio.com'`.
4. Creá la carpeta **`public_html/uploads/`**, subí allí `uploads.htaccess` y renombralo a **`.htaccess`** (impide ejecutar scripts dentro de `uploads/`).

---

## Paso 4: Compilar la tienda apuntando a MySQL y subirla
1. En tu computadora, creá un archivo `.env.production` en la raíz del proyecto con:
   ```env
   VITE_BACKEND_MODE=mysql
   VITE_MYSQL_API_URL=/api
   ```
2. Ejecutá:
   ```bash
   npm run build
   ```
3. Subí todo el contenido de la carpeta **`dist/`** dentro de **`public_html/`** (sin borrar las carpetas `api/` ni `uploads/`).
4. Probá entrar a `https://tudominio.com/api/health.php` para confirmar que MySQL responde con tus productos y categorías.

---

## Opción local: Probar con XAMPP
1. Iniciá **Apache** y **MySQL** en XAMPP.
2. En `http://localhost/phpmyadmin`, creá la base `thunder3d_db`, importá `schema.sql` (descomentando `CREATE DATABASE` y `USE`) y luego tu `.sql` exportado.
3. Copiá `backend_php/` a `C:/xampp/htdocs/api/`, renombrá `config.example.php` a `config.php` (`db_user: 'root'`, `db_pass: ''`).
4. Probá `http://localhost/api/health.php`.
