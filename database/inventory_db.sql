IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'inventory_db')
BEGIN
    CREATE DATABASE inventory_db;
END
GO
USE inventory_db;
GO

IF OBJECT_ID('ingredients', 'U') IS NULL
BEGIN
    CREATE TABLE ingredients (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(150) NOT NULL UNIQUE,
        unit NVARCHAR(30) NOT NULL, -- kg, lit, hop, goi
        quantity_in_stock DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (quantity_in_stock >= 0),
        min_threshold DECIMAL(10, 2) NOT NULL DEFAULT 5
    );
END
GO

INSERT INTO ingredients (name, unit, quantity_in_stock, min_threshold)
SELECT N'Cà phê hạt Robusta', N'kg', 25.5, 5.0
WHERE NOT EXISTS (SELECT 1 FROM ingredients WHERE name = N'Cà phê hạt Robusta');

INSERT INTO ingredients (name, unit, quantity_in_stock, min_threshold)
SELECT N'Sữa đặc Ngôi Sao Phương Nam', N'hộp', 48, 10
WHERE NOT EXISTS (SELECT 1 FROM ingredients WHERE name = N'Sữa đặc Ngôi Sao Phương Nam');

INSERT INTO ingredients (name, unit, quantity_in_stock, min_threshold)
SELECT N'Trà Ô Long lá khô', N'kg', 12.0, 3.0
WHERE NOT EXISTS (SELECT 1 FROM ingredients WHERE name = N'Trà Ô Long lá khô');
GO