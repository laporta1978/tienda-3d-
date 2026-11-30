# Guía de Instalación en Hostinger / XAMPP (MySQL + PHP)

Este paquete contiene la base de datos MySQL y la API REST en PHP para conectar la tienda **Thunder 3D**.

---

### Opción A: Subir a Hostinger (Producción)

1. **Crear la Base de Datos:**
   - Entra a tu panel **hPanel de Hostinger** -> **Bases de Datos MySQL**.
   - Crea una base de datos (ej: `u123456_thunder3d`), un usuario y una contraseña segura.
   - Abre **phpMyAdmin** desde Hostinger, haz clic en tu base de datos y ve a la pestaña **Importar**.
   - Selecciona el archivo `schema.sql` y dale a **Continuar**. Se crearán todas las tablas y categorías.

2. **Subir los Archivos PHP:**
   - En el Administrador de Archivos de Hostinger, entra en `public_html/`.
   - Crea una carpeta llamada `api/`.
   - Sube allí los archivos: `db.php`, `productos.php`, `categorias.php`.
   - Edita `db.php` y reemplaza `$db_name`, `$db_user` y `$db_pass` con los datos que creaste en el paso 1.

3. **Subir el Frontend de React:**
   - En tu computadora compila React ejecutando: `npm run build`.
   - Sube todo el contenido de la carpeta `dist/` a `public_html/`.

---

### Opción B: Probar en Local con XAMPP (Tu Computadora)

1. Inicia **Apache** y **MySQL** desde el panel de XAMPP.
2. Entra a `http://localhost/phpmyadmin` en tu navegador.
3. Haz clic en **Importar** y selecciona `schema.sql`.
4. Copia esta carpeta `backend_php` a `C:/xampp/htdocs/thunder3d-api/`.
5. En `db.php` ya está configurado con usuario `root` y sin contraseña para XAMPP.
6. Prueba en el navegador: `http://localhost/thunder3d-api/productos.php` y verás el JSON de tus productos.
