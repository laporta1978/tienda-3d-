# Guía de Publicación en Hosting (PHP + MySQL) — Thunder 3D

Esta carpeta contiene todo el backend **PHP 8+ / MySQL** listo para funcionar en **local con XAMPP** o en cualquier hosting tradicional con PHP y MySQL (**Hostinger**, **DonWeb**, **WNPower**, etc.).

---

## 1. Exportar tu base de datos desde XAMPP local

1. Abrí `http://localhost/phpmyadmin`.
2. Seleccioná la base de datos **`thunder3d_db`**.
3. Hacé clic en **Exportar** → **Rápido** → formato **SQL** → **Exportar**.
4. Guardá el archivo `.sql` descargado (ya incluye las tablas y todos tus datos reales actualizados).

*(Si empezás desde cero sin datos previos, usá `backend_php/schema.sql` para crear las 7 tablas vacías.)*

---

## 2. Crear la base de datos e importar en el hosting (ej. Hostinger hPanel)

1. Entrá a tu panel de hosting (**hPanel** en Hostinger, o **cPanel / Ferozo** en DonWeb/WNPower) → **Bases de datos MySQL**.
2. Creá una base de datos nueva (ej: `u123456789_thunder3d`), un usuario y una **contraseña segura**. Anotá los 3 datos.
3. Abrí **phpMyAdmin**, seleccioná la base de datos recién creada y andá a **Importar**:
   - Subí el archivo `.sql` que exportaste desde `thunder3d_db` (o `backend_php/schema.sql` si empezás desde cero).

---

## 3. Subir la API PHP y configurar `config.php`

1. En el Administrador de Archivos del hosting, dentro de **`public_html/`**, creá la carpeta **`api/`**.
2. Subí dentro de `public_html/api/` todos estos archivos de `backend_php/`:
   - `.htaccess` *(protege `config.php` y `schema.sql`)*
   - `db.php` *(incluye `JSON_INVALID_UTF8_SUBSTITUTE` para respuestas seguras)*
   - `login.php`, `health.php`
   - `productos.php`, `categorias.php`, `ordenes.php`, `cotizaciones.php`, `resenas.php`, `contacto.php`, `suscriptores.php`, `upload.php`
   - `config.example.php` *(renombralo a **`config.php`**)*
3. Editá **`public_html/api/config.php`** con tus datos reales de producción:
   - `db_host`: normalmente `'localhost'` (o el host que te indique tu hosting).
   - `db_name`, `db_user`, `db_pass`: las credenciales reales de tu base MySQL del hosting.
   - `allowed_origins`: tu dominio exacto, por ejemplo:
     ```php
     'allowed_origins' => [
         'https://tudominio.com',
         'https://www.tudominio.com',
     ],
     ```
   - `token_secret`: una clave aleatoria larga de 64 caracteres (`php -r "echo bin2hex(random_bytes(32));"`).
   - `admin_password_hash`: **cambiá cualquier clave de prueba local (como `MiClave123`) por una contraseña privada segura** y generá su hash bcrypt:
     ```bash
     php -r "echo password_hash('TU_CLAVE_PRIVADA_SEGURA', PASSWORD_BCRYPT);"
     ```
   - `public_base_url`: `'https://tudominio.com'`.
4. Creá la carpeta **`public_html/uploads/`**:
   - Subí allí `backend_php/uploads.htaccess` y renombralo a **`.htaccess`** *(impide ejecutar scripts dentro de `uploads/`)*.
   - Si ya tenías fotos subidas en `C:\xampp\htdocs\uploads\`, subilas también dentro de `public_html/uploads/`.

---

## 4. Compilar el frontend en modo MySQL y subirlo

1. Verificá que exista el archivo **`.env.production`** en la raíz de tu proyecto (`C:\thunder-3d\.env.production`) con:
   ```env
   VITE_BACKEND_MODE=mysql
   VITE_MYSQL_API_URL=/api
   ```
2. Ejecutá:
   ```bash
   npm install
   npm run build
   ```
3. Subí **todo el contenido de `dist/`** (`index.html` y la carpeta `assets/`) dentro de **`public_html/`** *(sin borrar `api/` ni `uploads/`)*.
4. Activá el certificado **SSL (HTTPS)** en tu hosting y verificá:
   - `https://tudominio.com/api/health.php` → debe responder OK con tus productos y categorías.
   - `https://tudominio.com/` → tienda funcionando con tus fotos y enlaces.
   - `https://tudominio.com/?admin=1` → panel de administración con tu nueva contraseña privada.

---

## 5. Checklist de Seguridad antes de abrir al público

- [ ] Cambiaste `admin_password_hash` por una contraseña privada fuerte (no usar `MiClave123`).
- [ ] Generaste un `token_secret` aleatorio único de 64 caracteres.
- [ ] Configuraste `allowed_origins` con tu dominio exacto `https://`.
- [ ] Verificaste que `public_html/api/.htaccess` y `public_html/uploads/.htaccess` estén subidos.
- [ ] No dejaste `schema.sql` ni archivos `.sql` de respaldo públicos dentro de `public_html/`.
- [ ] Activaste el certificado SSL (`https://`).

---

## 6. Uso y actualización local con XAMPP (Windows)

1. Iniciá **Apache** y **MySQL** en XAMPP.
2. En `http://localhost/phpmyadmin`, creá la base **`thunder3d_db`** e importá `schema.sql` (y tus datos).
3. Copiá el contenido de `backend_php/` a `C:\xampp\htdocs\api\`, renombrá `config.example.php` a `config.php` (`db_host: 'localhost'`, `db_name: 'thunder3d_db'`, `db_user: 'root'`, `db_pass: ''`).
4. Verificá `http://localhost/api/health.php`.
5. Para actualizar el diseño desde un nuevo ZIP descargado:
   - Reemplazá los archivos en `C:\thunder-3d` **sin borrar `.env.production`**.
   - Si cambió algo en `backend_php/` (ej. `db.php`), copiá solo ese archivo a `C:\xampp\htdocs\api\` **sin sobrescribir `config.php`**.
   - Ejecutá en `C:\thunder-3d>`:
     ```cmd
     npm run build
     xcopy /E /Y C:\thunder-3d\dist\* C:\xampp\htdocs\
     ```
   - Refrescá el navegador con **`Ctrl + F5`**.
