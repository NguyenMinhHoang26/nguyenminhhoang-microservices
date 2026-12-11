import { useEffect, useState, useMemo } from 'react';
import { MenuService, OrderService } from '../services/api';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80';

const BANNER_URL =
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1400&q=80';

export default function ClientOrderPage() {
  const [categories, setCategories] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [orders, setOrders] = useState([]);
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
      OrderService.getOrders().catch(() => ({ data: [] })),
    ])
      .then(([catRes, drinkRes, sizeRes, topRes, orderRes]) => {
        setCategories(catRes.data);
        setDrinks(drinkRes.data);
        setSizes(sizeRes.data);
        setToppings(topRes.data);
        setOrders(orderRes.data || []);
      })
      .catch(() =>
        setMessage({ type: 'error', text: 'Không thể tải thực đơn từ menu-service (8081)!' })
      );
  };

  useEffect(() => {
    loadMenu();
  }, []);

  const getDrinkImage = (drink) => {
    if (drink.imageUrl && drink.imageUrl.trim() !== '') return drink.imageUrl;
    const name = drink.name.toLowerCase();
    if (name.includes('bạc xỉu') || name.includes('cà phê sữa'))
      return 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80';
    if (name.includes('cà phê'))
      return 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80';
    if (name.includes('trà sữa') || name.includes('ô long') || name.includes('trân châu'))
      return 'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=600&q=80';
    if (name.includes('trà'))
      return 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80';
    if (name.includes('đá xay') || name.includes('matcha') || name.includes('socola'))
      return 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80';
    return FALLBACK_IMAGE;
  };

  // Thống kê Top nước uống được đặt nhiều nhất trong tháng
  const topMonthlyDrinks = useMemo(() => {
    if (drinks.length === 0) return [];

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Lọc các đơn hợp lệ trong tháng hiện tại
    const validOrders = orders.filter((o) => o.status !== 'CANCELLED');
    const monthlyOrders = validOrders.filter((o) => {
      if (!o.createdAt) return true;
      const d = new Date(o.createdAt);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const sourceOrders = monthlyOrders.length > 0 ? monthlyOrders : validOrders;
    const countMap = {};

    sourceOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = item.drinkId || item.drinkName;
        countMap[key] = (countMap[key] || 0) + Number(item.quantity || 1);
      });
    });

    // Ghép số lượng bán với danh sách đồ uống hiện có
    const ranked = drinks
      .map((d) => ({
        ...d,
        soldCount: countMap[d.id] || countMap[d.name] || 0,
      }))
      .sort((a, b) => b.soldCount - a.soldCount);

    return ranked.slice(0, 4);
  }, [drinks, orders]);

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
      setTimeout(loadMenu, 500);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Lỗi khi gửi đơn hàng tới order-service (8082)!';
      setMessage({ type: 'error', text: errMsg });
    }
  };

  const matchCategory = (drink, categoryObj) => {
    if (!categoryObj) return false;
    const drinkCatId = drink.categoryId ?? drink.category?.id;
    if (drinkCatId !== undefined && drinkCatId !== null) {
      return Number(drinkCatId) === Number(categoryObj.id);
    }
    const drinkCatName = (drink.categoryName ?? drink.category?.name ?? '').trim().toLowerCase();
    return drinkCatName === categoryObj.name.trim().toLowerCase();
  };

  const selectedCategoryObj = categories.find((c) => Number(c.id) === Number(selectedCat));

  const filteredDrinks =
    selectedCat === 'ALL' ? drinks : drinks.filter((d) => matchCategory(d, selectedCategoryObj));

  const currentMonthLabel = `Tháng ${new Date().getMonth() + 1}/${new Date().getFullYear()}`;

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 20px' }}>
      {/* Khung Banner Online đầu trang */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '250px',
          borderRadius: '16px',
          overflow: 'hidden',
          marginBottom: '26px',
          boxShadow: '0 6px 20px rgba(44, 30, 22, 0.14)',
          border: '1px solid #e6dfd5',
          background: '#2c1e16',
        }}
      >
        <img
          src={BANNER_URL}
          alt="Hệ Thống Quản Lý Quán Nước"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            filter: 'brightness(0.6)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            padding: '20px',
          }}
        >
          <h1
            style={{
              margin: '0 0 8px',
              fontSize: '34px',
              fontWeight: 800,
              color: '#fde68a',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.65)',
              letterSpacing: '0.5px',
            }}
          >
            HỆ THỐNG QUẢN LÝ QUÁN NƯỚC
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: '16px',
              color: '#f8f5f0',
              textShadow: '0 1px 6px rgba(0, 0, 0, 0.65)',
            }}
          >
            Thực Đơn Đa Dạng • Pha Chế Tươi Mới • Trải Nghiệm Công Nghệ
          </p>
        </div>
      </div>

      {/* Mục Top Nước Uống Bán Chạy Nhất Tháng */}
      {topMonthlyDrinks.length > 0 && (
        <section
          style={{
            background: 'linear-gradient(135deg, #fffdf9 0%, #f5ede2 100%)',
            border: '1px solid #e6dfd5',
            borderLeft: '5px solid #c86d2d',
            borderRadius: '14px',
            padding: '18px 20px',
            marginBottom: '28px',
            boxShadow: '0 4px 14px rgba(44, 30, 22, 0.06)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '14px',
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '20px', color: '#2c1e16' }}>
                🔥 Top Nước Uống Được Yêu Thích Nhất ({currentMonthLabel})
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#6b5e57' }}>
                Bảng xếp hạng tự động tổng hợp từ lượt đặt hàng thực tế trong tháng
              </p>
            </div>
            <span
              style={{
                background: '#fef3c7',
                color: '#b45309',
                border: '1px solid #fcd34d',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              Best Sellers
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '14px',
            }}
          >
            {topMonthlyDrinks.map((drink, index) => {
              const rankColors = ['#d97706', '#64748b', '#b45309', '#6f4e37'];
              const inStock = drink.isAvailable && (drink.stockQuantity ?? 1) > 0;
              return (
                <div
                  key={drink.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    background: '#ffffff',
                    border: '1px solid #e6dfd5',
                    borderRadius: '12px',
                    padding: '10px',
                    position: 'relative',
                  }}
                >
                  {/* Huy hiệu thứ hạng */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '-8px',
                      left: '-8px',
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      background: rankColors[index] || '#6f4e37',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                    }}
                  >
                    #{index + 1}
                  </div>

                  <img
                    src={getDrinkImage(drink)}
                    alt={drink.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '10px',
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '14px',
                        color: '#2c1e16',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {drink.name}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#c86d2d' }}>
                      {Number(drink.basePrice).toLocaleString()} đ
                    </div>
                    <div style={{ fontSize: '11px', color: '#047857', fontWeight: 600 }}>
                      Đã bán: {drink.soldCount} ly
                    </div>
                  </div>

                  <button
                    disabled={!inStock}
                    onClick={() => addToCart(drink)}
                    title="Thêm nhanh vào giỏ"
                    style={{
                      padding: '6px 10px',
                      background: inStock ? '#6f4e37' : '#d1c7bd',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: inStock ? 'pointer' : 'not-allowed',
                      flexShrink: 0,
                    }}
                  >
                    + Chọn
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Lưới 2 cột: Thực đơn bên trái & Giỏ hàng bên phải */}
      <div
        style={{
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
            {categories.map((c) => {
              const count = drinks.filter((d) => matchCategory(d, c)).length;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.id)}
                  style={btnFilter(Number(selectedCat) === Number(c.id))}
                >
                  {c.name} ({count})
                </button>
              );
            })}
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
                <div key={drink.id} style={{ ...cardStyle, overflow: 'hidden', padding: 0 }}>
                  {/* Khung ảnh đồ uống */}
                  <div
                    style={{
                      position: 'relative',
                      width: '100%',
                      height: '180px',
                      background: '#f3ece3',
                    }}
                  >
                    <img
                      src={getDrinkImage(drink)}
                      alt={drink.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '12px',
                        background: inStock
                          ? 'rgba(236, 253, 245, 0.95)'
                          : 'rgba(254, 242, 242, 0.95)',
                        color: inStock ? '#047857' : '#b91c1c',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.14)',
                      }}
                    >
                      {inStock ? `Còn ${drink.stockQuantity ?? 'sẵn'}` : 'Hết hàng'}
                    </span>
                  </div>

                  {/* Phần thông tin & tùy chọn bên dưới ảnh */}
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h3 style={{ margin: '0 0 6px', color: '#2c1e16', fontSize: '17px' }}>
                      {drink.name}
                    </h3>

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
                        style={{
                          width: '60px',
                          padding: '7px 8px',
                          textAlign: 'center',
                          fontWeight: 600,
                        }}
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

          <form
            onSubmit={handlePlaceOrder}
            style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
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