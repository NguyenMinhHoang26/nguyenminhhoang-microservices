CREATE DATABASE IF NOT EXISTS menu_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE menu_db;

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS drinks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    base_price DECIMAL(10, 2) NOT NULL CHECK (base_price >= 0),
    image_url VARCHAR(255),
    description VARCHAR(500),
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    stock_quantity INT NOT NULL DEFAULT 100 CHECK (stock_quantity >= 0),
    category_id BIGINT NOT NULL,
    CONSTRAINT fk_drink_category FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS sizes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    extra_price DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (extra_price >= 0)
);

CREATE TABLE IF NOT EXISTS toppings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    is_available BOOLEAN NOT NULL DEFAULT TRUE
);

-- Dữ liệu mẫu
INSERT IGNORE INTO categories (id, name, description) VALUES
(1, 'Cà phê', 'Cà phê pha phin và pha máy đậm vị'),
(2, 'Trà sữa', 'Trà sữa truyền thống và hiện đại'),
(3, 'Trà trái cây', 'Trà thanh mát kết hợp trái cây tươi'),
(4, 'Đá xay', 'Thức uống đá xay mát lạnh');

INSERT IGNORE INTO drinks (id, name, base_price, description, is_available, stock_quantity, category_id) VALUES
(1, 'Cà phê Sữa Đá Sài Gòn', 29000, 'Cà phê Robusta rang mộc pha phin cùng sữa đặc', TRUE, 100, 1),
(2, 'Bạc Xỉu', 32000, 'Nhiều sữa ít cà phê, béo ngậy thơm lừng', TRUE, 100, 1),
(3, 'Trà sữa Ô Long Nướng', 38000, 'Trà ô long rang thơm nồng kết hợp sữa tươi', TRUE, 80, 2),
(4, 'Trà sữa Trân Châu Đường Đen', 42000, 'Sữa tươi thanh trùng cùng trân châu nấu đường đen', TRUE, 80, 2),
(5, 'Trà Đào Cam Sả', 45000, 'Trà đen ủ lạnh cùng đào miếng giòn và sả tươi', TRUE, 60, 3);

INSERT IGNORE INTO sizes (id, name, extra_price) VALUES
(1, 'Size S', 0),
(2, 'Size M', 6000),
(3, 'Size L', 12000);

INSERT IGNORE INTO toppings (id, name, price, is_available) VALUES
(1, 'Trân châu đen', 7000, TRUE),
(2, 'Trân châu trắng giòn', 8000, TRUE),
(3, 'Kem Cheese', 12000, TRUE),
(4, 'Thạch trái cây', 7000, TRUE),
(5, 'Pudding trứng', 9000, TRUE);