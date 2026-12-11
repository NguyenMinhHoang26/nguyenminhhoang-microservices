import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/authService';

export default function LoginPage({ onLogin, onLoginSuccess }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = AuthService.login(username, password);
      if (onLogin) onLogin(user);
      if (onLoginSuccess) onLoginSuccess(user);
      navigate('/'); // Chuyển thẳng về Trang chủ sau khi đăng nhập
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      style={{
        maxWidth: '420px',
        margin: '60px auto',
        padding: '28px',
        background: '#ffffff',
        borderRadius: '14px',
        border: '1px solid #e6dfd5',
        borderTop: '4px solid #6f4e37',
        boxShadow: '0 4px 16px rgba(44, 30, 22, 0.08)',
      }}
    >
      <h2 style={{ margin: '0 0 6px', color: '#2c1e16' }}>Đăng nhập Quản trị</h2>
      <p style={{ margin: '0 0 20px', color: '#6b5e57', fontSize: '14px' }}>
        Dành cho Quản lý & Thu ngân quán (Mock Auth)
      </p>

      {error && (
        <div
          style={{
            padding: '10px 12px',
            marginBottom: '14px',
            borderRadius: '8px',
            background: '#fef2f2',
            color: '#991b1b',
            fontSize: '13px',
            border: '1px solid #fecaca',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: '#4a3c35' }}>
            Tên đăng nhập
          </label>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Nhập admin hoặc staff..."
            style={{ width: '100%', padding: '10px 12px' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px', color: '#4a3c35' }}>
            Mật khẩu
          </label>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu..."
            style={{ width: '100%', padding: '10px 12px' }}
          />
        </div>

        <button
          type="submit"
          style={{
            marginTop: '6px',
            padding: '11px',
            background: '#6f4e37',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '15px',
            cursor: 'pointer',
          }}
        >
          Đăng nhập Hệ thống
        </button>
      </form>

      <div
        style={{
          marginTop: '18px',
          padding: '10px',
          background: '#faf7f2',
          borderRadius: '8px',
          fontSize: '12px',
          color: '#6b5e57',
        }}
      >
        Tài khoản mẫu: <strong>admin</strong> / <strong>123</strong> hoặc <strong>staff</strong> /{' '}
        <strong>123</strong>
      </div>
    </div>
  );
}