import { useEffect, useState } from 'react';
import { MenuService } from '../services/api';

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  basePrice: '',
  stockQuantity: 100,
  description: '',
  imageUrl: '',
  isAvailable: true,
};

export default function AdminMenuSection() {
  const [drinks, setDrinks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);

  const loadData = () => {
    Promise.all([MenuService.getDrinks(), MenuService.getCategories()])
      .then(([drinkRes, catRes]) => {
        setDrinks(drinkRes.data);
        setCategories(catRes.data);
        if (!form.categoryId && catRes.data.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: catRes.data[0].id }));
        }
      })
      .catch(() =>
        setMessage({ type: 'error', text: 'Không thể tải dữ liệu từ menu-service (8081)!' })
      );
  };

  useEffect(() => {
    loadData();
  }, []);

  // Đổ dữ liệu món cần sửa lên form
  const handleEditClick = (drink) => {
    setEditingId(drink.id);
    setMessage(null);
    setForm({
      name: drink.name || '',
      categoryId: drink.categoryId ?? drink.category?.id ?? categories[0]?.id ?? '',
      basePrice: drink.basePrice ?? '',
      stockQuantity: drink.stockQuantity ?? 0,
      description: drink.description || '',
      imageUrl: drink.imageUrl || '',
      isAvailable: drink.isAvailable ?? true,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || '',
    });
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const payload = {
      name: form.name.trim(),
      categoryId: Number(form.categoryId),
      basePrice: Number(form.basePrice),
      stockQuantity: Number(form.stockQuantity),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      isAvailable: Boolean(form.isAvailable),
    };

    try {
      if (editingId) {
        await MenuService.updateDrink(editingId, payload);
        setMessage({ type: 'success', text: `Đã cập nhật đồ uống #${editingId} thành công!` });
      } else {
        await MenuService.createDrink(payload);
        setMessage({ type: 'success', text: 'Đã thêm đồ uống mới thành công!' });
      }
      handleCancelEdit();
      loadData();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Lỗi khi lưu đồ uống vào menu-service (8081)!';
      setMessage({ type: 'error', text: errMsg });
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn xóa món "${name}"?`)) return;
    try {
      await MenuService.deleteDrink(id);
      setMessage({ type: 'success', text: `Đã xóa món "${name}"!` });
      if (editingId === id) handleCancelEdit();
      loadData();
    } catch {
      setMessage({ type: 'error', text: 'Không thể xóa đồ uống này!' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Form Thêm / Chỉnh sửa đồ uống */}
      <div
        style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '12px',
          border: editingId ? '2px solid #d97706' : '1px solid #e6dfd5',
          boxShadow: '0 2px 8px rgba(44,30,22,0.06)',
        }}
      >
        <h3 style={{ margin: '0 0 14px', color: '#2c1e16' }}>
          {editingId ? `✏️ Chỉnh sửa Đồ uống #${editingId}` : '➕ Thêm Đồ uống Mới'}
        </h3>

        {message && (
          <div
            style={{
              padding: '10px 12px',
              marginBottom: '12px',
              borderRadius: '8px',
              fontSize: '13px',
              background: message.type === 'success' ? '#ecfdf5' : '#fef2f2',
              color: message.type === 'success' ? '#065f46' : '#991b1b',
              border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            }}
          >
            {message.text}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '12px',
          }}
        >
          <input
            required
            placeholder="Tên đồ uống..."
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            style={inputStyle}
          />

          <select
            required
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            style={inputStyle}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            required
            type="number"
            min="0"
            placeholder="Giá bán (VNĐ)..."
            value={form.basePrice}
            onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
            style={inputStyle}
          />

          <input
            required
            type="number"
            min="0"
            placeholder="Số lượng tồn kho..."
            value={form.stockQuantity}
            onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
            style={inputStyle}
          />

          <input
            placeholder="Link ảnh (URL online - tùy chọn)..."
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            style={{ ...inputStyle, gridColumn: '1 / -1' }}
          />

          <input
            placeholder="Mô tả hương vị..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ ...inputStyle, gridColumn: '1 / -1' }}
          />

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
            />
            Đang mở bán
          </label>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', gridColumn: '1 / -1' }}>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                style={{
                  padding: '9px 16px',
                  background: '#e5e7eb',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Hủy sửa
              </button>
            )}
            <button
              type="submit"
              style={{
                padding: '9px 20px',
                background: editingId ? '#d97706' : '#6f4e37',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {editingId ? 'Lưu Thay Đổi' : 'Thêm Đồ Uống'}
            </button>
          </div>
        </form>
      </div>

      {/* Bảng danh sách đồ uống */}
      <div
        style={{
          background: '#fff',
          padding: '18px',
          borderRadius: '12px',
          border: '1px solid #e6dfd5',
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ background: '#faf7f2', textAlign: 'left', borderBottom: '2px solid #e6dfd5' }}>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Tên đồ uống</th>
              <th style={thStyle}>Giá bán</th>
              <th style={thStyle}>Tồn kho</th>
              <th style={thStyle}>Trạng thái</th>
              <th style={thStyle}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {drinks.map((drink) => (
              <tr
                key={drink.id}
                style={{
                  borderBottom: '1px solid #f0e9df',
                  background: editingId === drink.id ? '#fffbeb' : 'transparent',
                }}
              >
                <td style={tdStyle}>#{drink.id}</td>
                <td style={{ ...tdStyle, fontWeight: 600, color: '#2c1e16' }}>{drink.name}</td>
                <td style={{ ...tdStyle, color: '#c86d2d', fontWeight: 700 }}>
                  {Number(drink.basePrice).toLocaleString()} đ
                </td>
                <td style={tdStyle}>{drink.stockQuantity ?? 0}</td>
                <td style={tdStyle}>
                  <span
                    style={{
                      padding: '3px 9px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      background: drink.isAvailable ? '#ecfdf5' : '#fef2f2',
                      color: drink.isAvailable ? '#047857' : '#b91c1c',
                    }}
                  >
                    {drink.isAvailable ? 'Đang bán' : 'Tạm ngưng'}
                  </span>
                </td>
                <td style={{ ...tdStyle, display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleEditClick(drink)}
                    style={{
                      padding: '5px 12px',
                      background: '#d97706',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(drink.id, drink.name)}
                    style={{
                      padding: '5px 12px',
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
    </div>
  );
}

const inputStyle = {
  padding: '9px 12px',
  border: '1px solid #d6ccc2',
  borderRadius: '8px',
  fontSize: '14px',
};

const thStyle = { padding: '10px 12px', color: '#4a3c35' };
const tdStyle = { padding: '10px 12px' };