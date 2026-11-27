import { useEffect, useState } from 'react';
import { MenuService, OrderService } from '../services/api';

export default function AdminPage() {
  const [categories, setCategories] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [orders, setOrders] = useState([]);

  const [newDrink, setNewDrink] = useState({
    name: '',
    basePrice: '',
    description: '',
    categoryId: '',
  });

  const loadData = async () => {
    const [catRes, drinkRes, orderRes] = await Promise.all([
      MenuService.getCategories(),
      MenuService.getDrinks(),
      OrderService.getOrders(),
    ]);
    setCategories(catRes.data);
    setDrinks(drinkRes.data);
    setOrders(orderRes.data);
    if (catRes.data.length > 0 && !newDrink.categoryId) {
      setNewDrink((prev) => ({ ...prev, categoryId: catRes.data[0].id }));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddDrink = async (e) => {
    e.preventDefault();
    await MenuService.createDrink({
      name: newDrink.name,
      basePrice: Number(newDrink.basePrice),
      description: newDrink.description,
      isAvailable: true,
      categoryId: Number(newDrink.categoryId),
    });
    setNewDrink({ name: '', basePrice: '', description: '', categoryId: categories[0]?.id || '' });
    loadData();
  };

  const handleDeleteDrink = async (id) => {
    await MenuService.deleteDrink(id);
    loadData();
  };

  const handleStatusChange = async (orderId, status) => {
    await OrderService.updateStatus(orderId, status);
    loadData();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Phần 1: Quản lý Đồ uống (menu-service) */}
      <section style={boxStyle}>
        <h2>Quản lý Thực đơn (Menu Service - MySQL)</h2>
        <form onSubmit={handleAddDrink} style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <input
            required
            placeholder="Tên đồ uống"
            value={newDrink.name}
            onChange={(e) => setNewDrink({ ...newDrink, name: e.target.value })}
            style={inputStyle}
          />
          <input
            required
            type="number"
            placeholder="Giá cơ bản (VNĐ)"
            value={newDrink.basePrice}
            onChange={(e) => setNewDrink({ ...newDrink, basePrice: e.target.value })}
            style={inputStyle}
          />
          <select
            value={newDrink.categoryId}
            onChange={(e) => setNewDrink({ ...newDrink, categoryId: e.target.value })}
            style={inputStyle}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            placeholder="Mô tả ngắn"
            value={newDrink.description}
            onChange={(e) => setNewDrink({ ...newDrink, description: e.target.value })}
            style={inputStyle}
          />
          <button type="submit" style={btnPrimary}>+ Thêm món</button>
        </form>

        <table style={tableStyle}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={thTd}>ID</th>
              <th style={thTd}>Tên món</th>
              <th style={thTd}>Danh mục</th>
              <th style={thTd}>Giá cơ bản</th>
              <th style={thTd}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {drinks.map((d) => (
              <tr key={d.id}>
                <td style={thTd}>{d.id}</td>
                <td style={thTd}>{d.name}</td>
                <td style={thTd}>{d.categoryName}</td>
                <td style={thTd}>{Number(d.basePrice).toLocaleString()} đ</td>
                <td style={thTd}>
                  <button onClick={() => handleDeleteDrink(d.id)} style={{ color: 'red', cursor: 'pointer' }}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Phần 2: Quản lý Đơn hàng (order-service) */}
      <section style={boxStyle}>
        <h2>Danh sách Đơn hàng (Order Service - SQL Server)</h2>
        <table style={tableStyle}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={thTd}>Mã Đơn</th>
              <th style={thTd}>Khách hàng</th>
              <th style={thTd}>Bàn</th>
              <th style={thTd}>Chi tiết món</th>
              <th style={thTd}>Tổng tiền</th>
              <th style={thTd}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td style={thTd}>#{o.id}</td>
                <td style={thTd}>{o.customerName}</td>
                <td style={thTd}>{o.tableNumber}</td>
                <td style={thTd}>
                  {o.items?.map((it) => (
                    <div key={it.id} style={{ fontSize: '13px' }}>
                      • {it.drinkName} ({it.sizeName}) x{it.quantity} — Topping: {it.toppingNames}
                    </div>
                  ))}
                </td>
                <td style={{ ...thTd, fontWeight: 'bold' }}>{Number(o.totalAmount).toLocaleString()} đ</td>
                <td style={thTd}>
                  <select
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    style={{ padding: '4px 8px', borderRadius: '4px' }}
                  >
                    <option value="PENDING">PENDING (Chờ pha chế)</option>
                    <option value="PREPARING">PREPARING (Đang làm)</option>
                    <option value="COMPLETED">COMPLETED (Hoàn thành)</option>
                    <option value="CANCELLED">CANCELLED (Đã hủy)</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

const boxStyle = { border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px', background: '#fff' };
const inputStyle = { padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' };
const btnPrimary = { padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' };
const tableStyle = { width: '100%', borderCollapse: 'collapse' };
const thTd = { border: '1px solid #e5e7eb', padding: '10px', textAlign: 'left' };