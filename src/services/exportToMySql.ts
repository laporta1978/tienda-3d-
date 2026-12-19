import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import { Product, Category } from '../types';

export interface ExportToMySqlResult {
  categoriesCount: number;
  productsCount: number;
  ordersCount: number;
  quotesCount: number;
  reviewsCount: number;
  skippedCollections: string[];
  fileName: string;
}

function sqlEscape(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '0';
  const str = String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\0/g, '\\0')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\x1a/g, '\\Z');
  return `'${str}'`;
}

function sqlJson(value: unknown): string {
  try {
    return sqlEscape(JSON.stringify(value ?? []));
  } catch {
    return sqlEscape('[]');
  }
}

async function safeReadCollection(name: string): Promise<{ docs: Array<{ id: string; data: any }>; ok: boolean }> {
  try {
    const snap = await getDocs(collection(db, name));
    return {
      ok: true,
      docs: snap.docs.map((d) => ({ id: d.id, data: d.data() || {} })),
    };
  } catch {
    return { ok: false, docs: [] };
  }
}

/**
 * Exports live data from Firebase Firestore (tienda1) — falling back to the
 * current in-memory catalog if needed — as a phpMyAdmin-ready MySQL .sql dump.
 */
export async function exportDatabaseToMySqlFile(
  fallbackProducts: Product[],
  fallbackCategories: Category[]
): Promise<ExportToMySqlResult> {
  const skippedCollections: string[] = [];

  const [catRes, prodRes, ordRes, quoteRes, revRes] = await Promise.all([
    safeReadCollection('categories'),
    safeReadCollection('products'),
    safeReadCollection('orders'),
    safeReadCollection('custom_quotes'),
    safeReadCollection('reviews'),
  ]);

  if (!catRes.ok) skippedCollections.push('categories (usando locales)');
  if (!prodRes.ok) skippedCollections.push('products (usando locales)');
  if (!ordRes.ok) skippedCollections.push('orders');
  if (!quoteRes.ok) skippedCollections.push('custom_quotes');
  if (!revRes.ok) skippedCollections.push('reviews');

  const categoriesToExport: Category[] =
    catRes.docs.length > 0
      ? catRes.docs.map(({ id, data }) => ({
          id,
          name: data.name || id,
          description: data.description || '',
          image: data.image || '',
          count: Number(data.count) || 0,
          iconName: data.iconName || 'Sparkles',
        }))
      : fallbackCategories;

  const productsToExport: Product[] =
    prodRes.docs.length > 0
      ? prodRes.docs.map(({ id, data }) => ({
          id,
          name: data.name || 'Producto 3D',
          slug: data.slug || id,
          category: data.category || 'jarras',
          categoryLabel: data.categoryLabel || 'General',
          description: data.description || '',
          longDescription: data.longDescription || '',
          price: Number(data.price) || 0,
          originalPrice: data.originalPrice !== null && data.originalPrice !== undefined ? Number(data.originalPrice) : undefined,
          isOffer: Boolean(data.isOffer),
          discountPercent: data.discountPercent !== null && data.discountPercent !== undefined ? Number(data.discountPercent) : undefined,
          image: typeof data.image === 'string' && !data.image.startsWith('blob:') ? data.image : '',
          additionalImages: Array.isArray(data.additionalImages)
            ? data.additionalImages.filter((u: unknown) => typeof u === 'string' && !u.startsWith('blob:'))
            : [],
          rating: Number(data.rating) || 5.0,
          reviewsCount: Number(data.reviewsCount) || 1,
          inStock: data.inStock !== false,
          onDemandOnly: Boolean(data.onDemandOnly),
          stockCount: data.stockCount !== undefined ? Number(data.stockCount) : 10,
          printMaterial: data.printMaterial || 'PLA+',
          dimensions: data.dimensions || '',
          printTime: data.printTime || '',
          colors: Array.isArray(data.colors) ? data.colors : [],
          tags: Array.isArray(data.tags) ? data.tags : [],
          isFeatured: Boolean(data.isFeatured),
        }))
      : fallbackProducts;

  const lines: string[] = [
    '-- =====================================================================',
    '-- EXPORTACIÓN COMPLETA THUNDER 3D: FIREBASE (tienda1) -> MYSQL',
    `-- Generado: ${new Date().toISOString()}`,
    '-- Archivo todo-en-uno: incluye la estructura de tablas + tus datos.',
    '-- Podés importarlo directo en phpMyAdmin (Hostinger o XAMPP).',
    '-- =====================================================================',
    'SET NAMES utf8mb4;',
    'SET FOREIGN_KEY_CHECKS = 0;',
    '',
    'CREATE TABLE IF NOT EXISTS `categorias` (',
    '  `id` VARCHAR(100) NOT NULL,',
    '  `name` VARCHAR(150) NOT NULL,',
    '  `description` TEXT NULL,',
    "  `iconName` VARCHAR(60) NOT NULL DEFAULT 'Sparkles',",
    '  `image` LONGTEXT NULL,',
    '  `count` INT NOT NULL DEFAULT 0,',
    '  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,',
    '  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,',
    '  PRIMARY KEY (`id`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
    'CREATE TABLE IF NOT EXISTS `productos` (',
    '  `id` VARCHAR(120) NOT NULL,',
    '  `name` VARCHAR(255) NOT NULL,',
    '  `slug` VARCHAR(150) NOT NULL,',
    "  `category` VARCHAR(100) NOT NULL DEFAULT 'jarras',",
    "  `categoryLabel` VARCHAR(150) NOT NULL DEFAULT 'General',",
    '  `description` TEXT NULL,',
    '  `longDescription` LONGTEXT NULL,',
    '  `price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,',
    '  `originalPrice` DECIMAL(12,2) NULL DEFAULT NULL,',
    '  `isOffer` TINYINT(1) NOT NULL DEFAULT 0,',
    '  `discountPercent` DECIMAL(5,2) NULL DEFAULT NULL,',
    '  `image` LONGTEXT NULL,',
    '  `additionalImages` LONGTEXT NULL,',
    '  `rating` DECIMAL(3,1) NOT NULL DEFAULT 5.0,',
    '  `reviewsCount` INT NOT NULL DEFAULT 1,',
    '  `inStock` TINYINT(1) NOT NULL DEFAULT 1,',
    '  `onDemandOnly` TINYINT(1) NOT NULL DEFAULT 0,',
    '  `stockCount` INT NOT NULL DEFAULT 10,',
    "  `printMaterial` VARCHAR(100) NOT NULL DEFAULT 'PLA+',",
    "  `dimensions` VARCHAR(120) NOT NULL DEFAULT '',",
    "  `printTime` VARCHAR(80) NOT NULL DEFAULT '',",
    '  `colors` TEXT NULL,',
    '  `tags` TEXT NULL,',
    '  `isFeatured` TINYINT(1) NOT NULL DEFAULT 0,',
    '  `lastClientSync` VARCHAR(60) NULL DEFAULT NULL,',
    '  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,',
    '  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,',
    '  PRIMARY KEY (`id`),',
    '  KEY `idx_productos_category` (`category`),',
    '  KEY `idx_productos_featured` (`isFeatured`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
    'CREATE TABLE IF NOT EXISTS `ordenes` (',
    '  `id` VARCHAR(64) NOT NULL,',
    '  `orderNumber` VARCHAR(40) NOT NULL,',
    '  `customer` LONGTEXT NOT NULL,',
    '  `items` LONGTEXT NOT NULL,',
    '  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,',
    '  `discount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,',
    '  `shippingCost` DECIMAL(12,2) NOT NULL DEFAULT 0.00,',
    '  `total` DECIMAL(12,2) NOT NULL DEFAULT 0.00,',
    "  `paymentMethod` VARCHAR(120) NOT NULL DEFAULT 'A coordinar',",
    "  `status` ENUM('pendiente', 'en_produccion', 'enviado', 'entregado') NOT NULL DEFAULT 'en_produccion',",
    '  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,',
    '  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,',
    '  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,',
    '  PRIMARY KEY (`id`),',
    '  UNIQUE KEY `uniq_order_number` (`orderNumber`),',
    '  KEY `idx_ordenes_status` (`status`),',
    '  KEY `idx_ordenes_created` (`created_at`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
    'CREATE TABLE IF NOT EXISTS `cotizaciones` (',
    '  `id` VARCHAR(64) NOT NULL,',
    "  `clientName` VARCHAR(150) NOT NULL DEFAULT 'Cliente Web',",
    '  `projectName` VARCHAR(255) NOT NULL,',
    "  `material` VARCHAR(120) NOT NULL DEFAULT 'PLA+',",
    '  `color` VARCHAR(100) NULL DEFAULT NULL,',
    '  `quantity` INT NOT NULL DEFAULT 1,',
    '  `dimensions` VARCHAR(150) NULL DEFAULT NULL,',
    '  `notes` TEXT NULL,',
    '  `fileName` VARCHAR(255) NULL DEFAULT NULL,',
    '  `fileUrl` TEXT NULL,',
    '  `fileDataUrl` LONGTEXT NULL,',
    '  `fileSize` BIGINT NULL DEFAULT NULL,',
    '  `fileType` VARCHAR(150) NULL DEFAULT NULL,',
    "  `status` ENUM('pendiente', 'cotizado', 'en_proceso', 'finalizado') NOT NULL DEFAULT 'pendiente',",
    '  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,',
    '  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,',
    '  PRIMARY KEY (`id`),',
    '  KEY `idx_cotizaciones_created` (`created_at`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
    'CREATE TABLE IF NOT EXISTS `resenas` (',
    '  `id` VARCHAR(64) NOT NULL,',
    '  `name` VARCHAR(150) NOT NULL,',
    "  `role` VARCHAR(120) NOT NULL DEFAULT 'Cliente Verificado',",
    "  `city` VARCHAR(120) NOT NULL DEFAULT 'Buenos Aires',",
    '  `avatar` TEXT NULL,',
    '  `rating` TINYINT NOT NULL DEFAULT 5,',
    '  `comment` TEXT NOT NULL,',
    "  `purchasedProduct` VARCHAR(200) NOT NULL DEFAULT 'Pieza 3D Personalizada',",
    '  `productImage` TEXT NULL,',
    "  `highlightTag` VARCHAR(120) NOT NULL DEFAULT 'Reseña de la Comunidad',",
    "  `dateLabel` VARCHAR(80) NOT NULL DEFAULT 'Recién publicado',",
    '  `verifiedPurchase` TINYINT(1) NOT NULL DEFAULT 1,',
    '  `featured` TINYINT(1) NOT NULL DEFAULT 0,',
    '  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,',
    '  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,',
    '  PRIMARY KEY (`id`),',
    '  KEY `idx_resenas_created` (`created_at`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
    'CREATE TABLE IF NOT EXISTS `contacto` (',
    '  `id` INT NOT NULL AUTO_INCREMENT,',
    '  `name` VARCHAR(150) NOT NULL,',
    '  `email` VARCHAR(200) NOT NULL,',
    '  `message` TEXT NOT NULL,',
    '  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,',
    '  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,',
    '  PRIMARY KEY (`id`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
    'CREATE TABLE IF NOT EXISTS `suscriptores` (',
    '  `id` INT NOT NULL AUTO_INCREMENT,',
    '  `email` VARCHAR(200) NOT NULL,',
    '  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,',
    '  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,',
    '  PRIMARY KEY (`id`),',
    '  UNIQUE KEY `uniq_suscriptor_email` (`email`)',
    ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;',
    '',
  ];

  // Categories
  lines.push('-- Categorías');
  for (const c of categoriesToExport) {
    lines.push(
      `INSERT INTO \`categorias\` (\`id\`, \`name\`, \`description\`, \`iconName\`, \`image\`, \`count\`) VALUES (${sqlEscape(c.id)}, ${sqlEscape(c.name)}, ${sqlEscape(c.description || '')}, ${sqlEscape(c.iconName || 'Sparkles')}, ${sqlEscape(c.image || '')}, ${sqlEscape(Number(c.count) || 0)}) ON DUPLICATE KEY UPDATE \`name\`=VALUES(\`name\`), \`description\`=VALUES(\`description\`), \`iconName\`=VALUES(\`iconName\`), \`image\`=VALUES(\`image\`), \`count\`=VALUES(\`count\`);`
    );
  }
  lines.push('');

  // Products
  lines.push('-- Productos');
  for (const p of productsToExport) {
    lines.push(
      `INSERT INTO \`productos\` (\`id\`, \`name\`, \`slug\`, \`category\`, \`categoryLabel\`, \`description\`, \`longDescription\`, \`price\`, \`originalPrice\`, \`isOffer\`, \`discountPercent\`, \`image\`, \`additionalImages\`, \`rating\`, \`reviewsCount\`, \`inStock\`, \`onDemandOnly\`, \`stockCount\`, \`printMaterial\`, \`dimensions\`, \`printTime\`, \`colors\`, \`tags\`, \`isFeatured\`) VALUES (${sqlEscape(p.id)}, ${sqlEscape(p.name)}, ${sqlEscape(p.slug || p.id)}, ${sqlEscape(p.category || 'jarras')}, ${sqlEscape(p.categoryLabel || 'General')}, ${sqlEscape(p.description || '')}, ${sqlEscape(p.longDescription || '')}, ${sqlEscape(Number(p.price) || 0)}, ${p.originalPrice !== undefined ? sqlEscape(Number(p.originalPrice)) : 'NULL'}, ${sqlEscape(Boolean(p.isOffer))}, ${p.discountPercent !== undefined ? sqlEscape(Number(p.discountPercent)) : 'NULL'}, ${sqlEscape(p.image || '')}, ${sqlJson(p.additionalImages || [])}, ${sqlEscape(Number(p.rating) || 5.0)}, ${sqlEscape(Number(p.reviewsCount) || 1)}, ${sqlEscape(p.inStock !== false)}, ${sqlEscape(Boolean(p.onDemandOnly))}, ${sqlEscape(p.stockCount !== undefined ? Number(p.stockCount) : 10)}, ${sqlEscape(p.printMaterial || 'PLA+')}, ${sqlEscape(p.dimensions || '')}, ${sqlEscape(p.printTime || '')}, ${sqlJson(p.colors || [])}, ${sqlJson(p.tags || [])}, ${sqlEscape(Boolean(p.isFeatured))}) ON DUPLICATE KEY UPDATE \`name\`=VALUES(\`name\`), \`price\`=VALUES(\`price\`), \`originalPrice\`=VALUES(\`originalPrice\`), \`isOffer\`=VALUES(\`isOffer\`), \`discountPercent\`=VALUES(\`discountPercent\`), \`category\`=VALUES(\`category\`), \`categoryLabel\`=VALUES(\`categoryLabel\`), \`description\`=VALUES(\`description\`), \`longDescription\`=VALUES(\`longDescription\`), \`image\`=VALUES(\`image\`), \`additionalImages\`=VALUES(\`additionalImages\`), \`inStock\`=VALUES(\`inStock\`), \`onDemandOnly\`=VALUES(\`onDemandOnly\`), \`stockCount\`=VALUES(\`stockCount\`), \`colors\`=VALUES(\`colors\`), \`tags\`=VALUES(\`tags\`), \`isFeatured\`=VALUES(\`isFeatured\`);`
    );
  }
  lines.push('');

  // Orders
  const allowedStatuses = new Set(['pendiente', 'en_produccion', 'enviado', 'entregado']);
  lines.push('-- Órdenes / Pedidos');
  for (const { id, data } of ordRes.docs) {
    const orderNumber = String(data.orderNumber || id).slice(0, 40);
    const status = allowedStatuses.has(data.status) ? data.status : 'en_produccion';
    lines.push(
      `INSERT INTO \`ordenes\` (\`id\`, \`orderNumber\`, \`customer\`, \`items\`, \`subtotal\`, \`discount\`, \`shippingCost\`, \`total\`, \`paymentMethod\`, \`status\`, \`clientTimestamp\`) VALUES (${sqlEscape(id)}, ${sqlEscape(orderNumber)}, ${sqlJson(data.customer || {})}, ${sqlJson(data.items || [])}, ${sqlEscape(Number(data.subtotal) || 0)}, ${sqlEscape(Number(data.discount) || 0)}, ${sqlEscape(Number(data.shippingCost) || 0)}, ${sqlEscape(Number(data.total) || 0)}, ${sqlEscape(data.paymentMethod || 'A coordinar')}, ${sqlEscape(status)}, ${sqlEscape(data.clientTimestamp || '')}) ON DUPLICATE KEY UPDATE \`status\`=VALUES(\`status\`), \`total\`=VALUES(\`total\`);`
    );
  }
  lines.push('');

  // Custom quotes
  const allowedQuoteStatuses = new Set(['pendiente', 'cotizado', 'en_proceso', 'finalizado']);
  lines.push('-- Cotizaciones a medida');
  for (const { id, data } of quoteRes.docs) {
    const qStatus = allowedQuoteStatuses.has(data.status) ? data.status : 'pendiente';
    lines.push(
      `INSERT INTO \`cotizaciones\` (\`id\`, \`clientName\`, \`projectName\`, \`material\`, \`color\`, \`quantity\`, \`dimensions\`, \`notes\`, \`fileName\`, \`fileUrl\`, \`fileDataUrl\`, \`fileSize\`, \`fileType\`, \`status\`, \`clientTimestamp\`) VALUES (${sqlEscape(id)}, ${sqlEscape(data.clientName || 'Cliente Web')}, ${sqlEscape(data.projectName || 'Proyecto 3D')}, ${sqlEscape(data.material || 'PLA+')}, ${data.color ? sqlEscape(data.color) : 'NULL'}, ${sqlEscape(Number(data.quantity) || 1)}, ${data.dimensions ? sqlEscape(data.dimensions) : 'NULL'}, ${data.notes ? sqlEscape(data.notes) : 'NULL'}, ${data.fileName ? sqlEscape(data.fileName) : 'NULL'}, ${data.fileUrl ? sqlEscape(data.fileUrl) : 'NULL'}, ${data.fileDataUrl ? sqlEscape(data.fileDataUrl) : 'NULL'}, ${data.fileSize !== undefined ? sqlEscape(Number(data.fileSize) || 0) : 'NULL'}, ${data.fileType ? sqlEscape(data.fileType) : 'NULL'}, ${sqlEscape(qStatus)}, ${sqlEscape(data.clientTimestamp || '')}) ON DUPLICATE KEY UPDATE \`projectName\`=VALUES(\`projectName\`);`
    );
  }
  lines.push('');

  // Reviews
  lines.push('-- Reseñas');
  for (const { id, data } of revRes.docs) {
    const rating = Math.min(5, Math.max(1, Math.round(Number(data.rating) || 5)));
    lines.push(
      `INSERT INTO \`resenas\` (\`id\`, \`name\`, \`role\`, \`city\`, \`avatar\`, \`rating\`, \`comment\`, \`purchasedProduct\`, \`productImage\`, \`highlightTag\`, \`dateLabel\`, \`verifiedPurchase\`, \`featured\`, \`clientTimestamp\`) VALUES (${sqlEscape(id)}, ${sqlEscape(data.name || 'Cliente Verificado')}, ${sqlEscape(data.role || 'Cliente Verificado')}, ${sqlEscape(data.city || 'Buenos Aires')}, ${sqlEscape(data.avatar || '')}, ${sqlEscape(rating)}, ${sqlEscape(data.comment || '')}, ${sqlEscape(data.purchasedProduct || 'Pieza 3D Personalizada')}, ${sqlEscape(data.productImage || '')}, ${sqlEscape(data.highlightTag || 'Reseña de la Comunidad')}, ${sqlEscape(data.date || 'Recién publicado')}, ${sqlEscape(data.verifiedPurchase !== false)}, ${sqlEscape(Boolean(data.featured))}, ${sqlEscape(data.clientTimestamp || '')}) ON DUPLICATE KEY UPDATE \`comment\`=VALUES(\`comment\`);`
    );
  }
  lines.push('');
  lines.push('SET FOREIGN_KEY_CHECKS = 1;');

  const sqlContent = lines.join('\n');
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `thunder3d_migracion_mysql_${dateStamp}.sql`;

  const blob = new Blob([sqlContent], { type: 'application/sql;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return {
    categoriesCount: categoriesToExport.length,
    productsCount: productsToExport.length,
    ordersCount: ordRes.docs.length,
    quotesCount: quoteRes.docs.length,
    reviewsCount: revRes.docs.length,
    skippedCollections,
    fileName,
  };
}
