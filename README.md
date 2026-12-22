# Thunder 3D Impresiones — Catálogo Online y Taller de Impresión 3D

Aplicación web e-commerce y vitrina interactiva para **Thunder 3D Impresiones**, especializada en la venta de productos impresos en 3D (jarras y chopps, mates térmicos, herramientas para cerámica, cortantes de repostería, llaveros/souvenirs, vasos y botellas cortadas) y cotizaciones personalizadas bajo demanda en CABA y Argentina.

---

## 1. Stack Tecnológico

- **Frontend:** React 19 + TypeScript (`~5.8`)
- **Build & Dev Server:** Vite 6 (puerto `3000` en desarrollo)
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/vite`) + diseño modular estilo *Bento Grid* (`#FDFCF0`, `#111111`, `#FF6B2B`)
- **Animaciones e Interacción:** `motion` (Framer Motion), `lucide-react`, `canvas-confetti`
- **Tipografías:** `Outfit` (títulos) y `Plus Jakarta Sans` (cuerpo)
- **Backend & Base de Datos:** API REST en **PHP 8+** con **MySQL** (`backend_php/`), lista para **XAMPP** (local) y hosting tradicional (**Hostinger**, **DonWeb**, **WNPower**, etc.)

---

## 2. Arquitectura General y Navegación

La aplicación está envuelta en un contexto global (`src/context/CartContext.tsx`) que administra el catálogo, categorías, carrito, favoritos, cupones de descuento, notificaciones *toast*, modo bajo demanda/WhatsApp y vistas principales (`shop`, `checkout`).

La base de datos **MySQL** actúa como única fuente de verdad para productos y categorías cuando está configurada en `.env.production` (`VITE_BACKEND_MODE=mysql` y `VITE_MYSQL_API_URL=/api`).

### Barra Superior y Encabezado Persistente
- **`TopBar.tsx`**: Cinta superior oscura con anuncios rotativos animados (envíos en CABA 24/48 hs, filamentos eco-friendly, atención por WhatsApp, 10% OFF por transferencia) y acceso visual al cupón **`THUNDER10`**.
- **`Header.tsx`**: Encabezado *sticky* con efecto vidrio (`backdrop-blur`), logotipo oficial de **Thunder 3D · Soluciones de Impresión**, menús desplegables (**Productos**, **Servicio**, **Más Info**), buscador rápido, favoritos, botón de carrito y botón de menú móvil (`#header-mobile-menu-toggle`) optimizado para pantallas angostas (`320px+`) para que nunca se desborde ni quede oculto.

---

## 3. Secciones Principales (`MainLayout`)

Cuando `currentView === 'shop'`, la página principal presenta **13 secciones** en secuencia vertical, seguidas por el pie de página y controles flotantes:

1. **Portada Principal — `#hero` (`Hero.tsx`)**  
   Tarjeta principal en formato Bento con propuesta de valor, acceso al catálogo (`#productos`) y tarjeta lateral que muestra el producto marcado como **Destacado** (estrella). Si ningún producto está destacado, muestra una tarjeta institucional de **Taller Thunder 3D** con botón **Ver catálogo**.
2. **Beneficios Diferenciales — `#beneficios` (`Benefits.tsx`)**  
   Grilla modular de ventajas del servicio: calidad de capas, filamentos eco-friendly, fabricación rápida, asesoramiento personalizado y envíos en CABA.
3. **Colecciones por Categoría — `#categorias` (`Categories.tsx`)**  
   Grilla visual de categorías activas cargadas desde MySQL (`jarras`, `ceramica`, `cortantes`, `mate`, `llaveros`, `botellas-cortadas`, `personalizados`, etc.) con contador real de productos y filtrado directo sobre `#productos`.
4. **Catálogo de Productos — `#productos` (`ProductGrid.tsx` + `ProductCard.tsx`)**  
   Buscador en tiempo real, filtros por categoría, **Ofertas Especiales**, **Favoritos**, stock y ordenamiento.  
   Cada tarjeta (`ProductCard.tsx`) incluye galería interactiva de fotos sobre la imagen, favoritos, badges de descuento/material, vista rápida y un pie en dos filas (precio arriba y botones **Agregar** / **Consultar** en grilla de 2 columnas iguales) para evitar que el texto **"Consultar"** se corte en pantallas chicas.
5. **Banner Promocional (`PromoBanner.tsx`)**  
   Bloque oscuro destacado con el cupón **`THUNDER10`** (10% OFF), copia al portapapeles con confirmación *toast* y marquesina de beneficios.
6. **Guía de Compra — `#como-comprar` (`HowItWorks.tsx`)**  
   Flujo explicado en 4 pasos.
7. **Cotizador y Servicio a Medida — `#personalizados` (`CustomProduct.tsx`)**  
   Configurador rápido para proyectos personalizados con tipo de pieza, material (`PLA+`, `PETG`, `TPU Flexible`), color y archivo adjunto de referencia. Guarda la solicitud en la base de datos y abre WhatsApp con el resumen.
8. **Proyectos Recientes a Medida — `#proyectos` (`RecentProjects.tsx`)**  
   Galería Bento filtrable por rubro alimentada desde `src/data/recentProjects.ts`, con modal de detalle técnico y botón de cotización por WhatsApp.
9. **Testimonios de Clientes — `#testimonios` (`Testimonials.tsx`)**  
   Reseñas verificadas con filtros, votos útiles (*likes*) y modal para publicar nuevas valoraciones.
10. **Sobre el Taller — `#nosotros` (`AboutSection.tsx`)**  
    Historia de **Thunder 3D Impresiones** en República de Mataderos (CABA), materiales biodegradables y precisión FDM.
11. **Compras Mayoristas y Eventos — `#mayoristas` (`WholesaleSection.tsx`)**  
    Selector de packs por volumen, beneficios incluidos, muestras reales y contacto mayorista.
12. **Preguntas Frecuentes — `#faq` (`FAQSection.tsx`)**  
    Acordeón interactivo con buscador y filtros temáticos.
13. **Contacto Directo — `#contacto` (`ContactSection.tsx`)**  
    Canales de atención y formulario de consulta guardado en la base de datos.

### Pie de Página (`Footer.tsx`) y Controles Flotantes
- **`Footer.tsx`**: Logotipo blanco transparente sobre `#111111`, enlaces rápidos y accesos directos oficiales:
  - **WhatsApp:** `https://wa.me/5491126718294`
  - **Instagram:** `https://www.instagram.com/thunders.3ds/`
  - **Facebook:** `https://www.facebook.com/thunders.3ds/`
  - **Email (Gmail directo en navegador):** `tongathunder@gmail.com`
- **Botón flotante de WhatsApp** (`App.tsx`): Esquina inferior izquierda.
- **Flechas flotantes subir / bajar** (`ScrollControls.tsx`): Esquina inferior derecha, con desplazamiento suave y estado dinámico mediante `ResizeObserver` para reflejar con precisión el inicio y el final de la página.

---

## 4. Vista de Checkout, Modales y Panel de Administración

### Vista de Checkout (`Checkout.tsx`)
Activa cuando `currentView === 'checkout'` (si el carrito está habilitado):
- Datos del comprador, barrio en CABA y método de entrega (**CABA Express**, **Correo Argentino**, **Retiro en Taller**).
- Medios de pago con íconos dedicados (`PaymentLogos.tsx`): **Mercado Pago**, **Transferencia Bancaria** y **Efectivo**.
- Confirmación visual con `canvas-confetti`, generación de número de orden (`#TH-...`), guardado en MySQL y envío por WhatsApp.

### Modales del Sistema
| Componente | Función Principal |
| :--- | :--- |
| `QuickViewModal.tsx` | Ficha detallada de producto, zoom (`ProductImageZoom.tsx`), selector de color/cantidad, descripción formateada (`ProductDescription.tsx`) y pedido por carrito o WhatsApp. |
| `CartDrawer.tsx` | Carrito lateral con edición de cantidades, cupones y envío asíncrono de pedidos por WhatsApp (evita doble envío, abre la pestaña sin bloqueos de pop-up, informa si el pedido se guardó correctamente y ofrece enlace directo de respaldo). |
| `SearchModal.tsx` | Buscador global instantáneo sobre el catálogo. |
| `CustomOrderModal.tsx` | Modal para enviar pedidos y cotizaciones personalizadas. |
| `AdminStockModal.tsx` | Panel protegido para gestionar productos, precios, ofertas, **Destacado** (estrella), stock, categorías/portadas (`CategoryEditModal.tsx`), pedidos, cotizaciones y configuración general en la base de datos. |
| `UserModal.tsx` | Seguimiento de pedidos por número de orden (`#TH-...`). |
| `ToastContainer.tsx` | Alertas flotantes no intrusivas (`success`, `info`, `warning`, `error`). |

### Cómo abrir el Panel de Administración
Podés ingresar mediante cualquiera de estos métodos:
- URL: `?admin=1`, `#admin`, `#/admin` o `/admin`
- Atajo de teclado: `F9`, `Alt + Shift + 3` o escribir `admin` fuera de un campo de texto
- Móvil / pie de página: **5 toques** seguidos sobre el texto de copyright del footer

---

## 5. Backend PHP + MySQL

Configurado mediante `.env.production` en la raíz del proyecto:

```env
VITE_BACKEND_MODE=mysql
VITE_MYSQL_API_URL=/api
```

Archivos clave en `backend_php/`:
- `schema.sql`: crea las 7 tablas (`categorias`, `productos`, `ordenes`, `cotizaciones`, `resenas`, `contacto`, `suscriptores`).
- `config.example.php`: plantilla para crear `api/config.php` con credenciales reales, `allowed_origins`, `token_secret` y `admin_password_hash` (bcrypt).
- `db.php`: conexión PDO y helper JSON con `JSON_INVALID_UTF8_SUBSTITUTE`.
- Endpoints: `login.php`, `health.php`, `productos.php`, `categorias.php`, `ordenes.php`, `cotizaciones.php`, `resenas.php`, `contacto.php`, `suscriptores.php`, `upload.php`.
- Seguridad: `.htaccess` (protege `config.php` y `schema.sql`) y `uploads.htaccess` (renombrar a `.htaccess` dentro de `uploads/`).

Para la guía completa paso a paso de XAMPP y Hostinger/DonWeb/WNPower, ver [`backend_php/INSTRUCCIONES_HOSTINGER.md`](backend_php/INSTRUCCIONES_HOSTINGER.md).

---

## 6. Estructura de Carpetas

```text
├── public/
│   └── assets/aistudio/          # Logotipos, fotos de productos y proyectos
├── src/
│   ├── components/               # Secciones, tarjetas, header, footer, scroll y modales
│   ├── context/
│   │   └── CartContext.tsx       # Estado global de tienda, carrito, favoritos y admin
│   ├── data/
│   │   ├── products.ts           # Estructura de datos y textos base (beneficios, FAQ, mayoristas)
│   │   ├── recentProjects.ts     # Galería de proyectos a medida
│   │   └── testimonials.ts       # Reseñas iniciales y métricas
│   ├── services/
│   │   ├── mysqlApi.ts           # Cliente REST para API PHP/MySQL
│   │   ├── db.ts                 # Capa de operaciones de órdenes, cotizaciones, reseñas y contacto
│   │   ├── storage.ts            # Subida y gestión de archivos en uploads/
│   │   └── exportToMySql.ts      # Exportador SQL compatible con MySQL
│   ├── types.ts                  # Tipos TypeScript
│   ├── App.tsx                   # Layout principal y controles flotantes
│   └── index.css                 # Tokens y Tailwind CSS v4
├── backend_php/                  # API PHP + esquema SQL + guía de despliegue
├── index.html                    # Entrada HTML y Google Fonts
└── package.json                  # Dependencias y scripts
```

---

## 7. Scripts y Actualización Local (XAMPP)

```bash
# Instalar dependencias (solo la primera vez o cuando se agregan paquetes)
npm install

# Desarrollo local en el puerto 3000
npm run dev

# Verificar tipos TypeScript
npm run lint

# Compilar para producción (genera dist/)
npm run build

# Previsualizar build de producción
npm run preview
```

### Flujo rápido para actualizar en Windows + XAMPP
1. Descargar el último ZIP del proyecto y reemplazar los archivos dentro de `C:\thunder-3d` **sin borrar `.env.production`**.
2. Confirmar que `.env.production` contenga `VITE_BACKEND_MODE=mysql` y `VITE_MYSQL_API_URL=/api`.
3. Ejecutar en `C:\thunder-3d>`:
   ```cmd
   npm run build
   xcopy /E /Y C:\thunder-3d\dist\* C:\xampp\htdocs\
   ```
   *(No borra `C:\xampp\htdocs\api\config.php`, `C:\xampp\htdocs\uploads\` ni tu base `thunder3d_db`.)*
4. Recargar el navegador con **`Ctrl + F5`**.
