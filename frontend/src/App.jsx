import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import ClientOrderPage from './pages/ClientOrderPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ fontFamily: 'system-ui, sans-serif', background: '#f9fafb', minHeight: '100vh' }}>
        <header
          style={{
            background: '#1e293b',
            color: '#fff',
            padding: '14px 32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h1 style={{ margin: 0, fontSize: '20px' }}>☕ Hệ Thống Quản Lý Quán Nước (Microservices)</h1>
          <nav style={{ display: 'flex', gap: '20px' }}>
            <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>
              Trang Đặt Món (Client)
            </Link>
            <Link to="/admin" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 'bold' }}>
              Quản Trị Viên (Admin)
            </Link>
          </nav>
        </header>

        <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
          <Routes>
            <Route path="/" element={<ClientOrderPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}