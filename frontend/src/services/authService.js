const AUTH_KEY = 'coffee_shop_user';

const MOCK_USERS = [
  { username: 'admin', password: '123', fullName: 'Nguyễn Minh Hoàng (Admin)', role: 'ADMIN' },
  { username: 'staff', password: '123', fullName: 'Nhân viên Thu ngân', role: 'ADMIN' },
];

export const AuthService = {
  login(username, password) {
    const found = MOCK_USERS.find(
      (u) => u.username === username.trim() && u.password === password
    );
    if (!found) {
      throw new Error('Sai tài khoản hoặc mật khẩu! (Gợi ý: admin / 123)');
    }
    const session = { username: found.username, fullName: found.fullName, role: found.role };
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return session;
  },

  logout() {
    localStorage.removeItem(AUTH_KEY);
  },

  getCurrentUser() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
};