import { request } from './api';

const query = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) params.set(key, value);
  });
  return params.size ? `?${params}` : '';
};

const json = (body) => ({ method: 'POST', body: JSON.stringify(body) });
const patch = (body) => ({ method: 'PATCH', body: JSON.stringify(body) });

export const api = {
  health: () => request('/api/health'),
  restaurants: (filters) => request(`/api/restaurants${query(filters)}`),
  restaurant: (id) => request(`/api/restaurants/${id}`),
  createRestaurant: (body) => request('/api/restaurants', json(body)),
  replaceRestaurant: (id, body) => request(`/api/restaurants/${id}`, { ...json(body), method: 'PUT' }),
  deleteRestaurant: (id) => request(`/api/restaurants/${id}`, { method: 'DELETE' }),
  menu: (filters) => request(`/api/menu-items${query(filters)}`),
  menuItem: (id) => request(`/api/menu-items/${id}`),
  createMenuItem: (body) => request('/api/menu-items', json(body)),
  updateMenuItem: (id, body) => request(`/api/menu-items/${id}`, patch(body)),
  deleteMenuItem: (id) => request(`/api/menu-items/${id}`, { method: 'DELETE' }),
  reviews: (restaurantId, filters) =>
    request(`/api/restaurants/${restaurantId}/reviews${query(filters)}`),
  review: (id) => request(`/api/reviews/${id}`),
  createReview: (restaurantId, body) => request(`/api/restaurants/${restaurantId}/reviews`, json(body)),
  updateReview: (id, body) => request(`/api/reviews/${id}`, patch(body)),
  deleteReview: (id) => request(`/api/reviews/${id}`, { method: 'DELETE' }),
  orders: (filters) => request(`/api/orders${query(filters)}`),
  order: (id) => request(`/api/orders/${id}`),
  createOrder: (body) => request('/api/orders', json(body)),
  updateOrderStatus: (id, status) => request(`/api/orders/${id}/status`, patch({ status })),
  assignDriver: (id, driver) => request(`/api/orders/${id}/driver`, patch({ driver })),
  deleteOrder: (id) => request(`/api/orders/${id}`, { method: 'DELETE' }),
  drivers: (filters) => request(`/api/drivers${query(filters)}`),
  createDriver: (body) => request('/api/drivers', json(body)),
  updateDriver: (id, body) => request(`/api/drivers/${id}`, patch(body)),
  deleteDriver: (id) => request(`/api/drivers/${id}`, { method: 'DELETE' }),
  users: () => request('/api/users'),
  setUserRole: (id, role) => request(`/api/users/${id}/role`, patch({ role })),
};
