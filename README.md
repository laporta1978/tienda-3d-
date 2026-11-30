# Thunder 3D Impresiones — Catálogo Online y Taller de Impresión 3D

Aplicación web e-commerce y vitrina interactiva para **Thunder 3D Impresiones**, especializada en la venta de productos impresos en 3D (jarras y chopps, mates térmicos, herramientas para cerámica, cortantes de repostería, llaveros/souvenirs, vasos y botellas cortadas) y cotizaciones personalizadas bajo demanda en CABA y Argentina.

---

## 1. Stack Tecnológico

- **Frontend:** React 19 + TypeScript (`~5.8`)
- **Build & Dev Server:** Vite 6 (puerto `3000`)
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/vite`) + diseño modular estilo *Bento Grid* (`#FDFCF0`, `#111111`, `#FF6B2B`)
- **Animaciones e Interacción:** `motion` (Framer Motion), `lucide-react`, `canvas-confetti`
- **Base de Datos en Tiempo Real:** Firebase Firestore (base de datos nombrada `tienda1`)
- **Tipografías:** `Outfit` (títulos) y `Plus Jakarta Sans` (cuerpo)
- **Backend Alternativo (opcional):** scripts PHP/SQL de referencia en `backend_php/` para despliegues tradicionales tipo Hostinger

---

## 2. Arquitectura General y Navegación

La aplicación está envuelta en un contexto global (`src/context/CartContext.tsx`) que administra el catálogo en tiempo real desde Firestore, categorías, carrito, favoritos, cupones de descuento, notificaciones *toast*, modo bajo demanda/WhatsApp y vistas principales (`shop`, `checkout`, `order-success`).

### Barra Superior y Encabezado Persistente
- **`TopBar.tsx`**: Cinta superior oscura con anuncios rotativos animados (envíos en CABA 24/48 hs, filamentos eco-friendly, atención por WhatsApp, 10% OFF por transferencia) y acceso visual al cupón **`THUNDER10`**.
- **`Header.tsx`**: Encabezado *sticky* con efecto vidrio (`backdrop-blur`), logotipo oficial de **Thunder 3D · Soluciones de Impresión**, menús desplegables (**Productos**, **Servicio**, **Más Info**), buscador rápido, favoritos, botón de carrito y menú móvil adaptable.

---

## 3. Análisis de Todas las Páginas y Secciones (`MainLayout`)

Cuando `currentView === 'shop'`, la página principal presenta **13 secciones principales** en secuencia vertical, seguidas por el pie de página y el botón flotante de WhatsApp:

### 1. Portada Principal — `#hero` (`Hero.tsx`)
- Tarjeta principal en formato Bento con propuesta de valor (*"Impresiones 3D para tu mundo"*), botón de acción hacia el catálogo (`#productos`) e indicadores clave del taller en CABA.
- Tarjeta lateral con vista previa interactiva del producto destacado y acceso directo a su ficha rápida.

### 2. Beneficios Diferenciales — `#beneficios` (`Benefits.tsx`)
- Grilla modular de 5 tarjetas que resumen las ventajas del servicio: calidad de capas, filamentos eco-friendly, fabricación rápida, asesoramiento personalizado y envíos en CABA.

### 3. Colecciones por Categoría — `#categorias` (`Categories.tsx`)
- Grilla visual de categorías activas cargadas dinámicamente desde `CartContext` / Firestore (`jarras`, `ceramica`, `cortantes`, `mate`, `llaveros`, `botellas-cortadas`, `personalizados`, etc.).
- Cada tarjeta muestra su foto de portada, cantidad actualizada de productos, ícono representativo y filtra automáticamente `#productos` al hacer clic.

### 4. Catálogo de Productos — `#productos` (`ProductGrid.tsx` + `ProductCard.tsx`)
- Buscador integrado en tiempo real por nombre, descripción, categoría, etiquetas o material de impresión (`PLA+`, `PETG`, `TPU`, etc.).
- Filtros rápidos por categoría, **Ofertas Especiales**, **Favoritos**, disponibilidad de stock y ordenamiento por precio, calificación o destacados.
- **`ProductCard.tsx`**: Tarjeta interactiva con cambio de fotos directo sobre la tarjeta (clic/toque sobre la imagen, flechas anterior/siguiente y puntos indicadores), botón de favoritos, badges de descuento/material, vista rápida y encargo directo por WhatsApp o carrito.

### 5. Banner Promocional — (`PromoBanner.tsx`)
- Bloque oscuro destacado con el cupón de bienvenida **`THUNDER10`** (10% OFF en el primer pedido), botón de copiado al portapapeles con confirmación *toast* y marquesina animada de beneficios vigentes.

### 6. Guía de Compra — `#como-comprar` (`HowItWorks.tsx`)
- Flujo explicado en 4 pasos (*Elegí tu producto o diseño → Consultá o personalizá → Impresión en taller 3D → Envío en CABA o retiro*).

### 7. Cotizador y Servicio a Medida — `#personalizados` (`CustomProduct.tsx`)
- Simulador rápido para proyectos personalizados donde el cliente selecciona tipo de pieza, material (`PLA+`, `PETG`, `TPU Flexible`), color y archivo adjunto de referencia.
- Registra la solicitud en Firestore (`custom_quotes`) y abre WhatsApp con el detalle formateado.

### 8. Proyectos Recientes a Medida — `#proyectos` (`RecentProjects.tsx`)
- Galería Bento filtrable por rubro (*Arquitectura & Maquetas*, *Ingeniería & Prototipos*, *Letreros en 3D*, *Trofeos & Premiaciones 3D*, *Arte & Decoración*) alimentada desde `src/data/recentProjects.ts`.
- Incluye modal de detalle técnico con especificaciones de impresión (altura de capa, relleno, peso, tecnología y tiempo de fabricación) y botón de cotización por WhatsApp.

### 9. Testimonios de Clientes — `#testimonios` (`Testimonials.tsx`)
- Grilla de reseñas verificadas con filtros por tipo de producto, contador de votos útiles (*likes*) y suscripción en tiempo real a nuevas reseñas almacenadas en Firestore (`reviews`).
- Incluye modal para que los clientes publiquen nuevas valoraciones con calificación por estrellas.

### 10. Sobre el Taller — `#nosotros` (`AboutSection.tsx`)
- Historia de **Thunder 3D Impresiones** en Mataderos (CABA), enfoque en filamentos biodegradables derivados del almidón de maíz y precisión FDM calibrada (`0.15 mm`).

### 11. Compras Mayoristas y Eventos — `#mayoristas` (`WholesaleSection.tsx`)
- Sección orientada a empresas, clubes, eventos y comercios (*"Eventos, Souvenirs y Regalos Empresariales"*).
- Selector de niveles/packs por volumen con precios escalonados, listado de beneficios incluidos, galería de muestras reales (llaveros y jarras personalizadas) y botón de contacto mayorista.

### 12. Preguntas Frecuentes — `#faq` (`FAQSection.tsx`)
- Acordeón interactivo con buscador y filtros temáticos (*Materiales & Cuidados*, *Envíos & Entregas*, *Personalizados*, *Mayoristas*).

### 13. Contacto Directo — `#contacto` (`ContactSection.tsx`)
- Canales de atención (WhatsApp, correo, ubicación y horarios en CABA) junto a un formulario de consulta que guarda los mensajes en la colección `contact_messages` de Firestore.

### Pie de Página (`Footer.tsx`) y Botón Flotante
- **`Footer.tsx`**: Incluye el logotipo blanco transparente sobre fondo `#111111`, resumen institucional, enlaces a redes sociales, accesos rápidos al catálogo, medios de pago/envío y acceso al panel de administración.
- **Botón flotante de WhatsApp** (en `App.tsx`): Acceso permanente en esquina inferior izquierda para chatear con el taller.

---

## 4. Vista de Checkout y Modales Interactivos

### Vista de Checkout (`Checkout.tsx`)
Se activa cuando `currentView === 'checkout'` (si el carrito está habilitado):
- Formulario de datos del comprador, selección de barrio en CABA y método de entrega (**CABA Express**, **Correo Argentino**, **Retiro en Taller**).
- Medios de pago configurados con iconografía dedicada (`PaymentLogos.tsx`): **Mercado Pago**, **Transferencia Bancaria** (con copia rápida de CBU/alias) y **Efectivo**.
- Confirmación visual con `canvas-confetti`, generación de número de orden (`#TH-...`), almacenamiento en Firestore (`orders`) y envío del resumen por WhatsApp.

### Modales del Sistema
| Componente | Función Principal |
| :--- | :--- |
| `QuickViewModal.tsx` | Ficha detallada de producto, galería con zoom (`ProductImageZoom.tsx`), selector de color/cantidad, especificaciones técnicas y botón de agregar al carrito o pedir por WhatsApp. |
| `CartDrawer.tsx` | Carrito lateral deslizante con edición de cantidades, eliminación de ítems, aplicación de cupones y transición al checkout. |
| `SearchModal.tsx` | Modal de búsqueda global instantánea sobre todo el catálogo. |
| `CustomOrderModal.tsx` | Modal dedicado para enviar pedidos y cotizaciones personalizadas desde cualquier botón CTA del sitio. |
| `AdminStockModal.tsx` | Panel protegido para supervisores del taller con gestión de inventario, stock, precios, creación/edición de productos, administración de categorías/portadas (`CategoryEditModal.tsx`) y sincronización manual o masiva con Firestore. |
| `UserModal.tsx` | Seguimiento de pedidos por número de orden en Firestore y preferencias locales del usuario. |
| `ToastContainer.tsx` | Sistema de alertas flotantes no intrusivas (`success`, `info`, `warning`, `error`). |

---

## 5. Integración con Firebase (`tienda1`)

Configurada en `firebase-applet-config.json`, `src/services/firebase.ts`, `src/services/db.ts`, `firebase-blueprint.json` y `firestore.rules`:

- **`products`**: Catálogo completo, precios, ofertas, galerías, colores, materiales y stock en tiempo real (`onSnapshot`).
- **`categories`**: Colecciones e imágenes de portada sincronizadas en vivo.
- **`orders`**: Registro de pedidos confirmados desde el checkout y consulta por número de orden.
- **`custom_quotes`**: Cotizaciones enviadas desde el configurador a medida.
- **`reviews`**: Reseñas de clientes publicadas y sincronizadas en la sección de testimonios.
- **`contact_messages`**: Consultas enviadas desde la sección de contacto.
- **`subscribers`**: Suscriptores registrados.

---

## 6. Estructura de Carpetas

```text
├── public/
│   └── assets/aistudio/       # Imágenes subidas, fotos de productos, proyectos y logotipos
├── src/
│   ├── components/            # Secciones de la tienda, tarjetas, modales y checkout
│   ├── context/
│   │   └── CartContext.tsx    # Estado global de tienda, carrito, favoritos y admin
│   ├── data/
│   │   ├── products.ts        # Catálogo inicial, categorías, beneficios, FAQ y mayoristas
│   │   ├── recentProjects.ts  # Galería de proyectos a medida
│   │   └── testimonials.ts    # Reseñas iniciales y métricas
│   ├── services/
│   │   ├── firebase.ts        # Inicialización de Firestore ('tienda1') y CRUD catálogo
│   │   ├── db.ts              # Operaciones de órdenes, cotizaciones, reseñas y contacto
│   │   └── storage.ts         # Utilidades de almacenamiento
│   ├── types.ts               # Definiciones TypeScript de productos, categorías y órdenes
│   ├── App.tsx                # Layout principal y orquestación de secciones y modales
│   └── index.css              # Tokens Bento Grid y configuración de Tailwind CSS v4
├── backend_php/               # Scripts PHP/MySQL opcionales para hosting tradicional
├── firebase-blueprint.json    # Esquema documental de colecciones Firestore
├── firestore.rules            # Reglas de seguridad de Firestore
├── index.html                 # Punto de entrada HTML y fuentes Google Fonts
└── package.json               # Dependencias y scripts de desarrollo/compilación
```

---

## 7. Scripts Disponibles

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo en el puerto 3000
npm run dev

# Verificar tipos TypeScript
npm run lint

# Compilar aplicación para producción
npm run build

# Previsualizar build de producción
npm run preview
```
