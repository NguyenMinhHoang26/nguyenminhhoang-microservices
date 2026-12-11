# Hệ Thống Quản Lý Quán Nước (Microservices Architecture - Lab 05)

**Sinh viên thực hiện:** Nguyễn Minh Hoàng  
**Công nghệ:** Java 21, Spring Boot 3, Spring Data JPA, RabbitMQ, MySQL, SQL Server, ReactJS (Vite)

---

## 1. Kiến trúc hệ thống

| Dịch vụ / Module | Port | Cơ sở dữ liệu | Chức năng chính |
| :--- | :---: | :--- | :--- |
| **menu-service** | `8081` | MySQL (`menu_db`) | Quản lý danh mục, đồ uống, size, topping, tồn kho; lắng nghe sự kiện trừ kho từ RabbitMQ. |
| **order-service** | `8082` | SQL Server (`order_db`) | Tạo đơn hàng, tính tổng tiền; phát sự kiện đặt hàng và lắng nghe cập nhật trạng thái `PAID`. |
| **payment-service** | `8083` | MySQL (`payment_db`) | Xử lý thanh toán (`CASH`, `QR_BANKING`), đối soát đơn qua `RestClient`, phát sự kiện `PAYMENT_SUCCESS`. |
| **frontend** | `5173` | LocalStorage (Auth) | Giao diện khách hàng đặt món, bảng xếp hạng Best Sellers, trang quản trị & thu ngân. |

---

## 2. Hướng dẫn khởi chạy

### Bước 1: Khởi động hạ tầng
* Mở **XAMPP** (Start MySQL cổng `3306`), **SQL Server** (cổng `1433`), và **RabbitMQ** (cổng `5672`).
* Tạo 3 database: `menu_db` (MySQL), `payment_db` (MySQL), và `order_db` (SQL Server).

### Bước 2: Chạy 3 Backend Microservices
Mở 3 terminal riêng biệt tại từng thư mục service và chạy:
```bash
./mvnw spring-boot:run