IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'order_db')
BEGIN
    CREATE DATABASE order_db;
END
GO
USE order_db;
GO

IF OBJECT_ID('orders', 'U') IS NULL
BEGIN
    CREATE TABLE orders (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        customer_name NVARCHAR(100) NOT NULL,
        table_number NVARCHAR(20) NOT NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
        total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
        created_at DATETIME2 DEFAULT GETDATE()
    );
END
GO

IF OBJECT_ID('order_items', 'U') IS NULL
BEGIN
    CREATE TABLE order_items (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        order_id BIGINT NOT NULL,
        drink_id BIGINT NOT NULL,
        drink_name NVARCHAR(150) NOT NULL,
        size_name NVARCHAR(50),
        topping_names NVARCHAR(255),
        quantity INT NOT NULL CHECK (quantity > 0),
        unit_price DECIMAL(10, 2) NOT NULL,
        subtotal DECIMAL(12, 2) NOT NULL,
        CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
END
GO