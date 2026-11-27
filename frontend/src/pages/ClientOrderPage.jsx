import { useEffect, useState } from 'react';
import { MenuService, OrderService } from '../services/api';

export default function ClientOrderPage() {
  const [categories, setCategories] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [selectedCat, setSelectedCat] = useState('ALL');

  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [message, setMessage] = useState(null);

  // State tạm cho từng món đang chọn tùy chọn
  const [options, setOptions] = useState({});

  useEffect(() => {
    Promise.all([
      MenuService.getCategories(),
      MenuService.getDrinks(),
      MenuService.getSizes(),
      MenuService.getToppings(),
    ])
      .then(([catRes, drinkRes, sizeRes, topRes]) => {
        setCategories(catRes.data);
        setDrinks(drinkRes.data);
        setSizes(sizeRes.data);
        setToppings(topRes.data);
      })
      .catch(() => setMessage({ type: 'error', text: 'Không thể tải thực đơn từ menu-service (8081)!' }));
  }, []);

  const getDrinkOption = (drinkId) =>
    options[drinkId] || { sizeId: sizes[0]?.id || '', toppingIds: [], quantity: 1 };

  const updateOption = (drinkId, patch) => {
    setOptions((prev) => ({
      ...prev,
      [drinkId]: { ...getDrinkOption(drinkId), ...patch },
    }));
  };

  const toggleTopping = (drinkId, toppingId) => {
    const current = getDrinkOption(drinkId).toppingIds;
    const exists = current.includes(toppingId);
    const updated = exists ? current.filter((id) => id !== toppingId) : [...current, toppingId];
    updateOption(drinkId, { toppingIds: updated });
  };

  const addToCart = (drink) => {
    const opt = getDrinkOption(drink.id);
    const sizeObj = sizes.find((s) => s.id === Number(opt.sizeId));
    const toppingObjs = toppings.filter((t) => opt.toppingIds.includes(t.id));

    const unitPrice =
      Number(drink.basePrice) +
      Number(sizeObj?.extraPrice || 0) +
      toppingObjs.reduce((sum, t) => sum + Number(t.price), 0);

    setCart((prev) => [
      ...prev,
      {
        drinkId: drink.id,
        drinkName: drink.name,
        sizeId: sizeObj ? sizeObj.id : null,
        sizeName: sizeObj ? sizeObj.name : 'Mặc định',
        toppingIds: opt.toppingIds,
        toppingNames: toppingObjs.map((t) => t.name).join(', ') || 'Không',
        quantity: Number(opt.quantity) || 1,
        unitPrice,
      },
    ]);
  };

  const removeCartItem = (index) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const totalEstimate = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setMessage(null);

    const payload = {
      customerName,
      tableNumber,
      items: cart.map((item) => ({
        drinkId: item.drinkId,
        sizeId: item.sizeId,
        toppingIds: item.toppingIds,
        quantity: item.quantity,
      })),
    };

    try {
      const res = await OrderService.createOrder(payload);
      setMessage({
        type: 'success',
        text: `Đặt hàng thành công! Mã đơn #${res.data.id} - Tổng tiền: ${Number(res.data.totalAmount).toLocaleString()} đ`,
      });
      setCart([]);
      setCustomerName('');
      setTableNumber('');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Lỗi khi gửi đơn hàng tới order-service (8082)!';
      setMessage({ type: 'error', text: errMsg });
    }
  };

  const filteredDrinks =
    selectedCat === 'ALL' ? drinks : drinks.filter((d) => d.categoryId === Number(selectedCat));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
      {/* Cột trái: Danh sách đồ uống */}
      <div>
        <h2>Thực đơn Quán nước</h2>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <button onClick={() => setSelectedCat('ALL')} style={btnFilter(selectedCat === 'ALL')}>
            Tất cả
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              style={btnFilter(selectedCat === c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {filteredDrinks.map((drink) => {
            const opt = getDrinkOption(drink.id);
            return (
              <div key={drink.id} style={cardStyle}>
                <h3 style={{ margin: '0 0 6px' }}>{drink.name}</h3>
                <p style={{ color: '#666', fontSize: '13px', margin: '0 0 8px' }}>{drink.description}</p>
                <div style={{ fontWeight: 'bold', color: '#d97706', marginBottom: '10px' }}>
                  {Number(drink.basePrice).toLocaleString()} đ
                </div>

                {/* Chọn Size */}
                {sizes.length > 0 && (
                  <div style={{ marginBottom: '8px' }}>
                    <label style={{ fontSize: '13px' }}>Size: </label>
                    <select
                      value={opt.sizeId}
                      onChange={(e) => updateOption(drink.id, { sizeId: e.target.value })}
                    >
                      {sizes.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} (+{Number(s.extraPrice).toLocaleString()}đ)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Chọn Topping */}
                {toppings.length > 0 && (
                  <div style={{ marginBottom: '8px', fontSize: '13px' }}>
                    <div>Topping:</div>
                    {toppings.map((t) => (
                      <label key={t.id} style={{ display: 'block', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={opt.toppingIds.includes(t.id)}
                          onChange={() => toggleTopping(drink.id, t.id)}
                        />{' '}
                        {t.name} (+{Number(t.price).toLocaleString()}đ)
                      </label>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <input
                    type="number"
                    min="1"
                    value={opt.quantity}
                    onChange={(e) => updateOption(drink.id, { quantity: e.target.value })}
                    style={{ width: '55px', padding: '4px' }}
                  />
                  <button
                    disabled={!drink.isAvailable}
                    onClick={() => addToCart(drink)}
                    style={{
                      flex: 1,
                      padding: '6px 10px',
                      background: drink.isAvailable ? '#2563eb' : '#9ca3af',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: drink.isAvailable ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {drink.isAvailable ? '+ Thêm vào giỏ' : 'Hết hàng'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cột phải: Giỏ hàng & Đặt đơn */}
      <div style={{ ...cardStyle, height: 'fit-content' }}>
        <h2>Giỏ hàng ({cart.length})</h2>
        {message && (
          <div
            style={{
              padding: '10px',
              marginBottom: '12px',
              borderRadius: '6px',
              background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
              color: message.type === 'success' ? '#166534' : '#991b1b',
            }}
          >
            {message.text}
          </div>
        )}

        {cart.length === 0 ? (
          <p style={{ color: '#666' }}>Chưa có món nào trong giỏ.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px' }}>
            {cart.map((item, idx) => (
              <li key={idx} style={{ borderBottom: '1px solid #eee', padding: '8px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>
                    {item.drinkName} (Size {item.sizeName}) x{item.quantity}
                  </strong>
                  <button onClick={() => removeCartItem(idx)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>
                    Xóa
                  </button>
                </div>
                <div style={{ fontSize: '12px', color: '#555' }}>Topping: {item.toppingNames}</div>
                <div style={{ fontSize: '13px', fontWeight: 'bold' }}>
                  {(item.unitPrice * item.quantity).toLocaleString()} đ
                </div>
              </li>
            ))}
          </ul>
        )}

        <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
          Tạm tính: {totalEstimate.toLocaleString()} đ
        </div>

        <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            required
            placeholder="Tên khách hàng..."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            style={inputStyle}
          />
          <input
            required
            placeholder="Số bàn (VD: Bàn 05)..."
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            style={inputStyle}
          />
          <button
            type="submit"
            disabled={cart.length === 0}
            style={{
              padding: '10px',
              background: cart.length === 0 ? '#9ca3af' : '#16a34a',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Gửi Đơn Hàng
          </button>
        </form>
      </div>
    </div>
  );
}

const cardStyle = { border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', background: '#fff' };
const inputStyle = { padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db' };
const btnFilter = (active) => ({
  padding: '6px 14px',
  borderRadius: '20px',
  border: '1px solid #2563eb',
  background: active ? '#2563eb' : '#fff',
  color: active ? '#fff' : '#2563eb',
  cursor: 'pointer',
});