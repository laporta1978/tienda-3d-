-- ==========================================================
-- THUNDER 3D - BASE DE DATOS MYSQL (Compatible con Hostinger & XAMPP)
-- ==========================================================

CREATE DATABASE IF NOT EXISTS `thunder3d_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `thunder3d_db`;

-- 1. TABLA CATEGORÍAS
DROP TABLE IF EXISTS `categorias`;
CREATE TABLE `categorias` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `icon` VARCHAR(50) DEFAULT 'Layers',
  `image` VARCHAR(500) NULL,
  `itemCount` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. TABLA PRODUCTOS
DROP TABLE IF EXISTS `productos`;
CREATE TABLE `productos` (
  `id` VARCHAR(100) NOT NULL PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `originalPrice` DECIMAL(10,2) NULL,
  `rating` DECIMAL(3,1) DEFAULT 5.0,
  `reviewsCount` INT DEFAULT 0,
  `category` VARCHAR(50) NOT NULL,
  `categoryLabel` VARCHAR(100) NOT NULL,
  `image` VARCHAR(500) NOT NULL,
  `additionalImages` TEXT NULL COMMENT 'JSON array de URLs de fotos secundarias',
  `description` TEXT NOT NULL,
  `longDescription` TEXT NULL,
  `inStock` TINYINT(1) DEFAULT 1,
  `stockCount` INT DEFAULT 15,
  `printMaterial` VARCHAR(100) DEFAULT 'PLA+',
  `printTime` VARCHAR(50) DEFAULT '4 hs',
  `dimensions` VARCHAR(100) DEFAULT '14 x 8 x 6 cm',
  `colors` TEXT NULL COMMENT 'JSON array de colores [{name, hex}]',
  `tags` TEXT NULL COMMENT 'JSON array de etiquetas',
  `isOffer` TINYINT(1) DEFAULT 0,
  `isFeatured` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`category`) REFERENCES `categorias`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. INSERTAR CATEGORÍAS INICIALES
INSERT INTO `categorias` (`id`, `name`, `description`, `icon`, `image`, `itemCount`) VALUES
('jarras', 'Jarras & Chopps', 'Chopps térmicos con interior de aluminio inoxidable', 'Wine', 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?auto=format&fit=crop&w=700&q=80', 12),
('ceramica', 'Cerámica', 'Herramientas texturadoras, rodillos y sellos', 'Shapes', 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=700&q=80', 6),
('cortantes', 'Cortantes Repostería', 'Moldes para galletitas y fondant con filo biselado', 'UtensilsCrossed', 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=700&q=80', 8),
('mate', 'Mates 3D', 'Mates térmicos con polímero apto alimenticio', 'Coffee', 'https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?auto=format&fit=crop&w=700&q=80', 6),
('llaveros', 'Llaveros 3D', 'Souvenirs y llaveros coleccionables en relieve', 'Key', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=80', 10),
('botellas-cortadas', 'Vasos y Botellas Cortadas', 'Vasos artesanales de botellas de vidrio recicladas', 'Wine', 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80', 4);
