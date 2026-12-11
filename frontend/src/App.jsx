import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import ClientOrderPage from './pages/ClientOrderPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import { AuthService } from './services/authService';

export default function App() {
  const [user, setUser] = useState(() => AuthService.getCurrentUser());

  const handleLogout = () => {
    AuthService.logout();
    setUser(null);
  };

  return (
    <BrowserRouter>
      <div style={{ fontFamily: 'system-ui, sans-serif', background: '#f8f5f0', minHeight: '100vh' }}>
        <header
          style={{
            background: '#2c1e16',
            color: '#fff',
            padding: '14px 32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.15)',
          }}
        >
          <Link to="/" style={{ textDecoration: 'none', color: '#fff' }}>
            <h1 style={{ margin: 0, fontSize: '20px', color: '#fff' }}>
              ☕ Hệ Thống Quản Lý Quán Nước (Microservices)
            </h1>
          </Link>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <Link to="/" style={{ color: '#f3ece3', textDecoration: 'none', fontWeight: 'bold' }}>
              Trang Đặt Món (Client)
            </Link>
            <Link to="/admin" style={{ color: '#fbbf24', textDecoration: 'none', fontWeight: 'bold' }}>
              Quản Trị Viên (Admin)
            </Link>

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '6px' }}>
                <span style={{ fontSize: '13px', color: '#d6ccc2' }}>
                  Xin chào, <strong>{user.username}</strong>
                </span>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: '5px 12px',
                    background: '#6f4e37',
                    color: '#fff',
                    border: '1px solid #8c664a',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 'bold',
                  }}
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                style={{
                  padding: '5px 12px',
                  background: '#6f4e37',
                  color: '#fff',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 'bold',
                }}
              >
                Đăng nhập
              </Link>
            )}
          </nav>
        </header>

        <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px' }}>
          <Routes>
            <Route path="/" element={<ClientOrderPage />} />
            <Route path="/login" element={<LoginPage onLogin={setUser} />} />
            <Route
              path="/admin"
              element={user?.role === 'ADMIN' ? <AdminPage /> : <Navigate to="/login" replace />}
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}