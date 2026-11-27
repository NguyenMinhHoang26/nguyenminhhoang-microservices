import axios from 'axios';

export const menuApi = axios.create({
  baseURL: 'http://localhost:8081/api',
  headers: { 'Content-Type': 'application/json' },
});

export const orderApi = axios.create({
  baseURL: 'http://localhost:8082/api',
  headers: { 'Content-Type': 'application/json' },
});

// Các hàm gọi API thực đơn (menu-service)
export const MenuService = {
  getCategories: () => menuApi.get('/categories'),
  createCategory: (data) => menuApi.post('/categories', data),
  deleteCategory: (id) => menuApi.delete(`/categories/${id}`),

  getDrinks: () => menuApi.get('/drinks'),
  createDrink: (data) => menuApi.post('/drinks', data),
  deleteDrink: (id) => menuApi.delete(`/drinks/${id}`),

  getSizes: () => menuApi.get('/sizes'),
  createSize: (data) => menuApi.post('/sizes', data),

  getToppings: () => menuApi.get('/toppings'),
  createTopping: (data) => menuApi.post('/toppings', data),
};

// Các hàm gọi API đơn hàng (order-service)
export const OrderService = {
  getOrders: () => orderApi.get('/orders'),
  createOrder: (data) => orderApi.post('/orders', data),
  updateStatus: (id, status) => orderApi.put(`/orders/${id}/status`, { status }),
  deleteOrder: (id) => orderApi.delete(`/orders/${id}`),
};