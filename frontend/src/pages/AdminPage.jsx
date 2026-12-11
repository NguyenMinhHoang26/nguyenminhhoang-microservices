import { useEffect, useState } from 'react';
import { MenuService, OrderService, PaymentService } from '../services/api';

export default function AdminPage() {
  const [categories, setCategories] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notice, setNotice] = useState(null);

  const [newDrink, setNewDrink] = useState({
    name: '',
    basePrice: '',
    stockQuantity: 100,
    description: '',
    categoryId: '',
  });

  const loadData = async () => {
    try {
      const [catRes, drinkRes, orderRes, payRes] = await Promise.all([
        MenuService.getCategories(),
        MenuService.getDrinks(),
        OrderService.getOrders(),
        PaymentService.getPayments().catch(() => ({ data: [] })),
      ]);
      setCategories(catRes.data);
      setDrinks(drinkRes.data);
      setOrders(orderRes.data);
      setPayments(payRes.data);
      if (catRes.data.length > 0 && !newDrink.categoryId) {
        setNewDrink((prev) => ({ ...prev, categoryId: catRes.data[0].id }));
      }
    } catch {
      setNotice({ type: 'error', text: 'Không thể tải dữ liệu từ các microservices!' });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddDrink = async (e) => {
    e.preventDefault();
    setNotice(null);
    try {
      await MenuService.createDrink({
        name: newDrink.name,
        basePrice: Number(newDrink.basePrice),
        stockQuantity: Number(newDrink.stockQuantity) || 100,
        description: newDrink.description,
        isAvailable: true,
        categoryId: Number(newDrink.categoryId),
      });
      setNewDrink({
        name: '',
        basePrice: '',
        stockQuantity: 100,
        description: '',
        categoryId: categories[0]?.id || '',
      });
      setNotice({ type: 'success', text: 'Đã thêm đồ uống mới vào menu-service (8081)!' });
      loadData();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Lỗi khi thêm món mới!',
      });
    }
  };

  const handleDeleteDrink = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa món này?')) return;
    await MenuService.deleteDrink(id);
    loadData();
  };

  const handleStatusChange = async (orderId, status) => {
    await OrderService.updateStatus(orderId, status);
    loadData();
  };

  const handlePayOrder = async (orderId, method) => {
    setNotice(null);
    try {
      const res = await PaymentService.processPayment(orderId, method);
      setNotice({
        type: 'success',
        text: `Thanh toán thành công đơn #${orderId} (${method}) — Mã giao dịch: ${res.data.transactionCode}`,
      });
      // Đợi 400ms để RabbitMQ cập nhật trạng thái PAID bên order-service
      setTimeout(loadData, 400);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Lỗi kết nối payment-service (8083)!',
      });
    }
  };

  return (
    <div
      style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '24px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '28px',
      }}
    >
      {notice && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            fontWeight: 500,
            fontSize: '14px',
            background: notice.type === 'success' ? '#ecfdf5' : '#fef2f2',
            color: notice.type === 'success' ? '#065f46' : '#991b1b',
            border: `1px solid ${notice.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
          }}
        >
          {notice.text}
        </div>
      )}

      {/* Phần 1: Danh sách Đơn hàng & Thanh toán (order-service 8082 + payment-service 8083) */}
      <section style={boxStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <h2 style={{ margin: 0, color: '#2c1e16', fontSize: '20px' }}>
            Danh sách Đơn hàng & Thu ngân (Order 8082 + Payment 8083)
          </h2>
          <button onClick={loadData} style={btnRefresh}>
            Làm mới dữ liệu
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr style={{ background: '#faf7f2' }}>
                <th style={thStyle}>Mã Đơn</th>
                <th style={thStyle}>Khách hàng</th>
                <th style={thStyle}>Bàn</th>
                <th style={thStyle}>Chi tiết món</th>
                <th style={thStyle}>Tổng tiền</th>
                <th style={thStyle}>Thanh toán (Port 8083)</th>
                <th style={thStyle}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const isPaid = o.status === 'PAID' || o.status === 'COMPLETED';
                return (
                  <tr key={o.id} style={{ borderBottom: '1px solid #efe8de' }}>
                    <td style={tdStyle}>
                      <strong>#{o.id}</strong>
                      {o.orderCode && (
                        <div style={{ fontSize: '12px', color: '#6b5e57' }}>{o.orderCode}</div>
                      )}
                    </td>
                    <td style={tdStyle}>{o.customerName}</td>
                    <td style={tdStyle}>{o.tableNumber}</td>
                    <td style={tdStyle}>
                      {o.items?.map((it) => (
                        <div key={it.id} style={{ fontSize: '13px', color: '#3f3530', marginBottom: '2px' }}>
                          • <strong>{it.drinkName}</strong> ({it.sizeName}) ×{it.quantity} — Topping:{' '}
                          {it.toppingNames || 'Không'}
                        </div>
                      ))}
                    </td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: '#c86d2d', whiteSpace: 'nowrap' }}>
                      {Number(o.totalAmount).toLocaleString()} đ
                    </td>
                    <td style={tdStyle}>
                      {isPaid ? (
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: 700,
                            background: '#ecfdf5',
                            color: '#047857',
                          }}
                        >
                          Đã thanh toán
                        </span>
                      ) : (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => handlePayOrder(o.id, 'CASH')}
                            style={btnPay('#15803d')}
                          >
                            Tiền mặt
                          </button>
                          <button
                            onClick={() => handlePayOrder(o.id, 'QR_BANKING')}
                            style={btnPay('#1d4ed8')}
                          >
                            QR Banking
                          </button>
                        </div>
                      )}
                    </td>
                    <td style={tdStyle}>
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        style={{ padding: '6px 8px', borderRadius: '6px' }}
                      >
                        <option value="PENDING">PENDING (Chờ pha chế)</option>
                        <option value="PREPARING">PREPARING (Đang làm)</option>
                        <option value="PAID">PAID (Đã thanh toán)</option>
                        <option value="COMPLETED">COMPLETED (Hoàn thành)</option>
                        <option value="CANCELLED">CANCELLED (Đã hủy)</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Phần 2: Quản lý Đồ uống (menu-service 8081) */}
      <section style={boxStyle}>
        <h2 style={{ margin: '0 0 16px', color: '#2c1e16', fontSize: '20px' }}>
          Quản lý Thực đơn (Menu Service - MySQL 8081)
        </h2>
        <form
          onSubmit={handleAddDrink}
          style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '18px',
            flexWrap: 'wrap',
            padding: '14px',
            background: '#faf7f2',
            borderRadius: '10px',
          }}
        >
          <input
            required
            placeholder="Tên đồ uống"
            value={newDrink.name}
            onChange={(e) => setNewDrink({ ...newDrink, name: e.target.value })}
            style={{ ...inputStyle, flex: '1 1 180px' }}
          />
          <input
            required
            type="number"
            placeholder="Giá cơ bản (VNĐ)"
            value={newDrink.basePrice}
            onChange={(e) => setNewDrink({ ...newDrink, basePrice: e.target.value })}
            style={{ ...inputStyle, width: '150px' }}
          />
          <input
            required
            type="number"
            placeholder="Tồn kho"
            value={newDrink.stockQuantity}
            onChange={(e) => setNewDrink({ ...newDrink, stockQuantity: e.target.value })}
            style={{ ...inputStyle, width: '110px' }}
          />
          <select
            value={newDrink.categoryId}
            onChange={(e) => setNewDrink({ ...newDrink, categoryId: e.target.value })}
            style={{ ...inputStyle, minWidth: '140px' }}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Mô tả ngắn"
            value={newDrink.description}
            onChange={(e) => setNewDrink({ ...newDrink, description: e.target.value })}
            style={{ ...inputStyle, flex: '2 1 200px' }}
          />
          <button type="submit" style={btnPrimary}>
            + Thêm món
          </button>
        </form>

        <div style={{ overflowX: 'auto' }}>
          <table style={tableStyle}>
            <thead>
              <tr style={{ background: '#faf7f2' }}>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>Tên món</th>
                <th style={thStyle}>Danh mục</th>
                <th style={thStyle}>Giá cơ bản</th>
                <th style={thStyle}>Tồn kho</th>
                <th style={thStyle}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {drinks.map((d) => (
                <tr key={d.id} style={{ borderBottom: '1px solid #efe8de' }}>
                  <td style={tdStyle}>{d.id}</td>
                  <td style={tdStyle}>
                    <strong>{d.name}</strong>
                    {d.description && (
                      <div style={{ fontSize: '12px', color: '#6b5e57' }}>{d.description}</div>
                    )}
                  </td>
                  <td style={tdStyle}>{d.categoryName}</td>
                  <td style={{ ...tdStyle, fontWeight: 600, color: '#c86d2d' }}>
                    {Number(d.basePrice).toLocaleString()} đ
                  </td>
                  <td style={tdStyle}>{d.stockQuantity ?? 100}</td>
                  <td style={tdStyle}>
                    <button
                      onClick={() => handleDeleteDrink(d.id)}
                      style={{
                        padding: '5px 10px',
                        background: '#dc2626',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Phần 3: Lịch sử Giao dịch Thanh toán (payment-service 8083) */}
      <section style={boxStyle}>
        <h2 style={{ margin: '0 0 14px', color: '#2c1e16', fontSize: '20px' }}>
          Lịch sử Giao dịch Thanh toán (Payment Service - MySQL 8083)
        </h2>
        {payments.length === 0 ? (
          <p style={{ color: '#6b5e57', fontSize: '14px', margin: 0 }}>
            Chưa có giao dịch thanh toán nào. Hãy nhấn nút <strong>Tiền mặt</strong> hoặc{' '}
            <strong>QR Banking</strong> ở bảng đơn hàng phía trên để kiểm thử.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr style={{ background: '#faf7f2' }}>
                  <th style={thStyle}>Mã Giao Dịch</th>
                  <th style={thStyle}>Mã Đơn</th>
                  <th style={thStyle}>Số tiền</th>
                  <th style={thStyle}>Phương thức</th>
                  <th style={thStyle}>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #efe8de' }}>
                    <td style={tdStyle}>
                      <strong>{p.transactionCode}</strong>
                    </td>
                    <td style={tdStyle}>#{p.orderId}</td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: '#15803d' }}>
                      {Number(p.amount).toLocaleString()} đ
                    </td>
                    <td style={tdStyle}>{p.paymentMethod}</td>
                    <td style={tdStyle}>
                      <span
                        style={{
                          padding: '3px 9px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 700,
                          background: '#ecfdf5',
                          color: '#047857',
                        }}
                      >
                        {p.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const boxStyle = {
  border: '1px solid #e6dfd5',
  borderRadius: '12px',
  padding: '20px',
  background: '#ffffff',
  boxShadow: '0 2px 8px rgba(44, 30, 22, 0.05)',
};

const inputStyle = {
  padding: '8px 10px',
  borderRadius: '8px',
};

const btnPrimary = {
  padding: '9px 18px',
  background: '#6f4e37',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  fontWeight: 600,
  cursor: 'pointer',
};

const btnRefresh = {
  padding: '7px 14px',
  background: '#f3ece3',
  color: '#6f4e37',
  border: '1px solid #d5cabd',
  borderRadius: '8px',
  fontWeight: 600,
  fontSize: '13px',
  cursor: 'pointer',
};

const btnPay = (bg) => ({
  padding: '5px 10px',
  background: bg,
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  fontSize: '12px',
  fontWeight: 600,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
});

const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: '14px' };
const thStyle = {
  borderBottom: '2px solid #e6dfd5',
  padding: '10px 12px',
  textAlign: 'left',
  color: '#4a3c35',
  fontWeight: 700,
};
const tdStyle = { padding: '10px 12px', verticalAlign: 'middle' };