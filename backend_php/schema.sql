-- =====================================================================
-- THUNDER 3D - BASE DE DATOS MYSQL COMPLETA (Hostinger & XAMPP)
-- Motor: InnoDB | Codificación: utf8mb4_unicode_ci
-- =====================================================================
-- En Hostinger: creá primero la base en hPanel -> Bases de datos MySQL,
-- seleccionala en phpMyAdmin e importá este archivo (no hace falta CREATE DATABASE).
-- En XAMPP local: podés descomentar las 2 líneas de abajo.
-- CREATE DATABASE IF NOT EXISTS `thunder3d_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE `thunder3d_db`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. CATEGORÍAS
CREATE TABLE IF NOT EXISTS `categorias` (
  `id` VARCHAR(100) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT NULL,
  `iconName` VARCHAR(60) NOT NULL DEFAULT 'Sparkles',
  `image` LONGTEXT NULL,
  `count` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. PRODUCTOS
CREATE TABLE IF NOT EXISTS `productos` (
  `id` VARCHAR(120) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(150) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'jarras',
  `categoryLabel` VARCHAR(150) NOT NULL DEFAULT 'General',
  `description` TEXT NULL,
  `longDescription` LONGTEXT NULL,
  `price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `originalPrice` DECIMAL(12,2) NULL DEFAULT NULL,
  `isOffer` TINYINT(1) NOT NULL DEFAULT 0,
  `discountPercent` DECIMAL(5,2) NULL DEFAULT NULL,
  `image` LONGTEXT NULL,
  `additionalImages` LONGTEXT NULL COMMENT 'JSON array de URLs de fotos secundarias',
  `rating` DECIMAL(3,1) NOT NULL DEFAULT 5.0,
  `reviewsCount` INT NOT NULL DEFAULT 1,
  `inStock` TINYINT(1) NOT NULL DEFAULT 1,
  `onDemandOnly` TINYINT(1) NOT NULL DEFAULT 0,
  `stockCount` INT NOT NULL DEFAULT 10,
  `printMaterial` VARCHAR(100) NOT NULL DEFAULT 'PLA+',
  `dimensions` VARCHAR(120) NOT NULL DEFAULT '',
  `printTime` VARCHAR(80) NOT NULL DEFAULT '',
  `colors` TEXT NULL COMMENT 'JSON array de colores [{name, hex}]',
  `tags` TEXT NULL COMMENT 'JSON array de etiquetas',
  `isFeatured` TINYINT(1) NOT NULL DEFAULT 0,
  `lastClientSync` VARCHAR(60) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_productos_category` (`category`),
  KEY `idx_productos_featured` (`isFeatured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. ÓRDENES / PEDIDOS
CREATE TABLE IF NOT EXISTS `ordenes` (
  `id` VARCHAR(64) NOT NULL,
  `orderNumber` VARCHAR(40) NOT NULL,
  `customer` LONGTEXT NOT NULL COMMENT 'JSON con datos de contacto y entrega',
  `items` LONGTEXT NOT NULL COMMENT 'JSON array con productos pedidos',
  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `discount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `shippingCost` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `total` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `paymentMethod` VARCHAR(120) NOT NULL DEFAULT 'A coordinar',
  `status` ENUM('pendiente', 'en_produccion', 'enviado', 'entregado') NOT NULL DEFAULT 'en_produccion',
  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_order_number` (`orderNumber`),
  KEY `idx_ordenes_status` (`status`),
  KEY `idx_ordenes_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. COTIZACIONES A MEDIDA
CREATE TABLE IF NOT EXISTS `cotizaciones` (
  `id` VARCHAR(64) NOT NULL,
  `clientName` VARCHAR(150) NOT NULL DEFAULT 'Cliente Web',
  `projectName` VARCHAR(255) NOT NULL,
  `material` VARCHAR(120) NOT NULL DEFAULT 'PLA+',
  `color` VARCHAR(100) NULL DEFAULT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `dimensions` VARCHAR(150) NULL DEFAULT NULL,
  `notes` TEXT NULL,
  `fileName` VARCHAR(255) NULL DEFAULT NULL,
  `fileUrl` TEXT NULL,
  `fileDataUrl` LONGTEXT NULL,
  `fileSize` BIGINT NULL DEFAULT NULL,
  `fileType` VARCHAR(150) NULL DEFAULT NULL,
  `status` ENUM('pendiente', 'cotizado', 'en_proceso', 'finalizado') NOT NULL DEFAULT 'pendiente',
  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cotizaciones_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. RESEÑAS / TESTIMONIOS
CREATE TABLE IF NOT EXISTS `resenas` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `role` VARCHAR(120) NOT NULL DEFAULT 'Cliente Verificado',
  `city` VARCHAR(120) NOT NULL DEFAULT 'Buenos Aires',
  `avatar` TEXT NULL,
  `rating` TINYINT NOT NULL DEFAULT 5,
  `comment` TEXT NOT NULL,
  `purchasedProduct` VARCHAR(200) NOT NULL DEFAULT 'Pieza 3D Personalizada',
  `productImage` TEXT NULL,
  `highlightTag` VARCHAR(120) NOT NULL DEFAULT 'Reseña de la Comunidad',
  `dateLabel` VARCHAR(80) NOT NULL DEFAULT 'Recién publicado',
  `verifiedPurchase` TINYINT(1) NOT NULL DEFAULT 1,
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_resenas_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. MENSAJES DE CONTACTO
CREATE TABLE IF NOT EXISTS `contacto` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. SUSCRIPTORES NEWSLETTER
CREATE TABLE IF NOT EXISTS `suscriptores` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(200) NOT NULL,
  `clientTimestamp` VARCHAR(80) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_suscriptor_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. CATEGORÍAS INICIALES (no pisa las existentes)
INSERT INTO `categorias` (`id`, `name`, `description`, `iconName`, `image`, `count`) VALUES
('jarras', 'Jarras & Chopps', 'Chopps térmicos con interior de aluminio inoxidable', 'Wine', 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?auto=format&fit=crop&w=700&q=80', 12),
('ceramica', 'Cerámica', 'Herramientas texturadoras, rodillos y sellos', 'Shapes', 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=700&q=80', 6),
('cortantes', 'Cortantes Repostería', 'Moldes para galletitas y fondant con filo biselado', 'UtensilsCrossed', 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=700&q=80', 8),
('mate', 'Mates 3D', 'Mates térmicos con polímero apto alimenticio', 'Coffee', 'https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?auto=format&fit=crop&w=700&q=80', 6),
('llaveros', 'Llaveros 3D', 'Souvenirs y llaveros coleccionables en relieve', 'Key', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=80', 10),
('botellas-cortadas', 'Vasos y Botellas Cortadas', 'Vasos artesanales de botellas de vidrio recicladas', 'Wine', 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80', 4)
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `description` = VALUES(`description`),
  `iconName` = VALUES(`iconName`);

SET FOREIGN_KEY_CHECKS = 1;
