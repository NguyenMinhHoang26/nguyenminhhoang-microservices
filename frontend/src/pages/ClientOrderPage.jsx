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
  const [options, setOptions] = useState({});

  const loadMenu = () => {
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
      .catch(() =>
        setMessage({ type: 'error', text: 'Không thể tải thực đơn từ menu-service (8081)!' })
      );
  };

  useEffect(() => {
    loadMenu();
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
        toppingNames: toppingObjs.map((t) => t.name).join(', ') || 'Không topping',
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
        text: `Đặt hàng thành công! Mã đơn #${res.data.id} — Tổng: ${Number(
          res.data.totalAmount
        ).toLocaleString()} đ`,
      });
      setCart([]);
      setCustomerName('');
      setTableNumber('');
      setTimeout(loadMenu, 500); // Cập nhật lại tồn kho mới sau khi RabbitMQ xử lý
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Lỗi khi gửi đơn hàng tới order-service (8082)!';
      setMessage({ type: 'error', text: errMsg });
    }
  };

  const filteredDrinks =
    selectedCat === 'ALL' ? drinks : drinks.filter((d) => d.categoryId === Number(selectedCat));

  return (
    <div
      style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '24px 20px',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 2.2fr) minmax(320px, 1fr)',
        gap: '28px',
        alignItems: 'start',
      }}
    >
      {/* Cột trái: Danh sách đồ uống */}
      <div>
        <div style={{ marginBottom: '18px' }}>
          <h2 style={{ margin: '0 0 6px', color: '#2c1e16', fontSize: '24px' }}>
            Thực đơn Quán nước
          </h2>
          <p style={{ margin: 0, color: '#6b5e57', fontSize: '14px' }}>
            Chọn đồ uống, kích cỡ và topping yêu thích của bạn
          </p>
        </div>

        {/* Thanh lọc danh mục */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button onClick={() => setSelectedCat('ALL')} style={btnFilter(selectedCat === 'ALL')}>
            Tất cả ({drinks.length})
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

        {/* Lưới thẻ đồ uống */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '18px',
          }}
        >
          {filteredDrinks.map((drink) => {
            const opt = getDrinkOption(drink.id);
            const inStock = drink.isAvailable && (drink.stockQuantity ?? 1) > 0;
            return (
              <div key={drink.id} style={cardStyle}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '8px',
                    marginBottom: '6px',
                  }}
                >
                  <h3 style={{ margin: 0, color: '#2c1e16', fontSize: '17px' }}>{drink.name}</h3>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: '12px',
                      whiteSpace: 'nowrap',
                      background: inStock ? '#ecfdf5' : '#fef2f2',
                      color: inStock ? '#047857' : '#b91c1c',
                      border: `1px solid ${inStock ? '#a7f3d0' : '#fecaca'}`,
                    }}
                  >
                    {inStock ? `Còn ${drink.stockQuantity ?? 'sẵn'}` : 'Hết hàng'}
                  </span>
                </div>

                <p
                  style={{
                    color: '#6b5e57',
                    fontSize: '13px',
                    margin: '0 0 10px',
                    minHeight: '38px',
                  }}
                >
                  {drink.description || 'Hương vị đặc trưng pha chế tươi mới mỗi ngày.'}
                </p>

                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '18px',
                    color: '#c86d2d',
                    marginBottom: '12px',
                  }}
                >
                  {Number(drink.basePrice).toLocaleString()} đ
                </div>

                {/* Chọn Size */}
                {sizes.length > 0 && (
                  <div
                    style={{
                      marginBottom: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <label style={{ fontSize: '13px', fontWeight: 600, color: '#4a3c35' }}>
                      Kích cỡ:
                    </label>
                    <select
                      value={opt.sizeId}
                      onChange={(e) => updateOption(drink.id, { sizeId: e.target.value })}
                      style={{ flex: 1, padding: '6px 8px' }}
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
                  <div
                    style={{
                      marginBottom: '12px',
                      padding: '8px 10px',
                      background: '#faf7f2',
                      borderRadius: '8px',
                      border: '1px solid #efe8de',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#4a3c35',
                        marginBottom: '6px',
                      }}
                    >
                      Thêm Topping:
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      {toppings.map((t) => (
                        <label
                          key={t.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '13px',
                            color: '#3f3530',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={opt.toppingIds.includes(t.id)}
                            onChange={() => toggleTopping(drink.id, t.id)}
                          />
                          <span style={{ flex: 1 }}>{t.name}</span>
                          <span style={{ color: '#6b5e57', fontSize: '12px' }}>
                            +{Number(t.price).toLocaleString()}đ
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Số lượng & Nút thêm */}
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <input
                    type="number"
                    min="1"
                    max={drink.stockQuantity || 99}
                    value={opt.quantity}
                    onChange={(e) => updateOption(drink.id, { quantity: e.target.value })}
                    style={{ width: '60px', padding: '7px 8px', textAlign: 'center', fontWeight: 600 }}
                  />
                  <button
                    disabled={!inStock}
                    onClick={() => addToCart(drink)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      background: inStock ? '#6f4e37' : '#d1c7bd',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 600,
                      fontSize: '14px',
                      cursor: inStock ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {inStock ? '+ Thêm vào giỏ' : 'Tạm hết hàng'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cột phải: Giỏ hàng & Đặt đơn (Sticky) */}
      <div
        style={{
          ...cardStyle,
          position: 'sticky',
          top: '20px',
          borderTop: '4px solid #6f4e37',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #efe8de',
            paddingBottom: '12px',
            marginBottom: '14px',
          }}
        >
          <h2 style={{ margin: 0, color: '#2c1e16', fontSize: '20px' }}>Giỏ hàng</h2>
          <span
            style={{
              background: '#f3ece3',
              color: '#6f4e37',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: '14px',
              fontSize: '13px',
            }}
          >
            {cart.length} món
          </span>
        </div>

        {message && (
          <div
            style={{
              padding: '10px 12px',
              marginBottom: '14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 500,
              background: message.type === 'success' ? '#ecfdf5' : '#fef2f2',
              color: message.type === 'success' ? '#065f46' : '#991b1b',
              border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            }}
          >
            {message.text}
          </div>
        )}

        {cart.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '24px 12px',
              color: '#8c7e75',
              background: '#faf7f2',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '14px',
            }}
          >
            Chưa có món nào trong giỏ. Hãy chọn đồ uống bên trái nhé!
          </div>
        ) : (
          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: '0 0 16px',
              maxHeight: '300px',
              overflowY: 'auto',
            }}
          >
            {cart.map((item, idx) => (
              <li
                key={idx}
                style={{
                  borderBottom: '1px dashed #e6dfd5',
                  padding: '10px 0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <strong style={{ color: '#2c1e16', fontSize: '14px' }}>
                    {item.drinkName}{' '}
                    <span style={{ color: '#6f4e37', fontWeight: 600 }}>
                      ({item.sizeName}) ×{item.quantity}
                    </span>
                  </strong>
                  <button
                    onClick={() => removeCartItem(idx)}
                    style={{
                      color: '#dc2626',
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    Xóa
                  </button>
                </div>
                <div style={{ fontSize: '12px', color: '#6b5e57', margin: '2px 0' }}>
                  {item.toppingNames}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#c86d2d' }}>
                  {(item.unitPrice * item.quantity).toLocaleString()} đ
                </div>
              </li>
            ))}
          </ul>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px',
            background: '#faf7f2',
            borderRadius: '8px',
            marginBottom: '16px',
          }}
        >
          <span style={{ fontWeight: 600, color: '#4a3c35' }}>Tổng tạm tính:</span>
          <span style={{ fontSize: '20px', fontWeight: 800, color: '#c86d2d' }}>
            {totalEstimate.toLocaleString()} đ
          </span>
        </div>

        <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            required
            placeholder="Tên khách hàng (VD: Minh Hoàng)..."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            style={inputStyle}
          />
          <input
            required
            placeholder="Số bàn hoặc Mang về (VD: Bàn 05)..."
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            style={inputStyle}
          />
          <button
            type="submit"
            disabled={cart.length === 0}
            style={{
              marginTop: '4px',
              padding: '12px',
              background: cart.length === 0 ? '#d1c7bd' : '#15803d',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '15px',
              cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Xác Nhận Đặt Đơn
          </button>
        </form>
      </div>
    </div>
  );
}

const cardStyle = {
  border: '1px solid #e6dfd5',
  borderRadius: '12px',
  padding: '18px',
  background: '#ffffff',
  boxShadow: '0 2px 8px rgba(44, 30, 22, 0.05)',
  display: 'flex',
  flexDirection: 'column',
};

const inputStyle = {
  padding: '10px 12px',
  width: '100%',
};

const btnFilter = (active) => ({
  padding: '7px 16px',
  borderRadius: '20px',
  border: '1px solid #6f4e37',
  background: active ? '#6f4e37' : '#ffffff',
  color: active ? '#ffffff' : '#6f4e37',
  fontWeight: 600,
  fontSize: '13px',
  cursor: 'pointer',
  transition: 'all 0.15s',
});