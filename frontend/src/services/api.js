import axios from 'axios';

const GATEWAY_API_URL =
  import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8080/api';

export const menuApi = axios.create({
  baseURL: import.meta.env.VITE_MENU_API_URL || GATEWAY_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const orderApi = axios.create({
  baseURL: import.meta.env.VITE_ORDER_API_URL || GATEWAY_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const paymentApi = axios.create({
  baseURL: import.meta.env.VITE_PAYMENT_API_URL || GATEWAY_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Các hàm gọi API thực đơn (menu-service qua API Gateway)
export const MenuService = {
  getCategories: () => menuApi.get('/categories'),
  createCategory: (data) => menuApi.post('/categories', data),
  deleteCategory: (id) => menuApi.delete(`/categories/${id}`),

  getDrinks: () => menuApi.get('/drinks'),
  createDrink: (data) => menuApi.post('/drinks', data),
  updateDrink: (id, data) => menuApi.put(`/drinks/${id}`, data),
  deleteDrink: (id) => menuApi.delete(`/drinks/${id}`),

  getSizes: () => menuApi.get('/sizes'),
  createSize: (data) => menuApi.post('/sizes', data),

  getToppings: () => menuApi.get('/toppings'),
  createTopping: (data) => menuApi.post('/toppings', data),
};

// Các hàm gọi API đơn hàng (order-service qua API Gateway)
export const OrderService = {
  getOrders: () => orderApi.get('/orders'),
  createOrder: (data) => orderApi.post('/orders', data),
  updateStatus: (id, status) => orderApi.put(`/orders/${id}/status`, { status }),
  deleteOrder: (id) => orderApi.delete(`/orders/${id}`),
};

// Các hàm gọi API thanh toán (payment-service qua API Gateway)
export const PaymentService = {
  getPayments: () => paymentApi.get('/payments'),
  processPayment: (orderId, paymentMethod) =>
    paymentApi.post('/payments', { orderId, paymentMethod }),
};