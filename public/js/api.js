// ─── API Client ─────────────────────────────────────────────────────────────
const API = {
  async request(method, url, body) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin'
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  },
  get: (url) => API.request('GET', url),
  post: (url, body) => API.request('POST', url, body),
  put: (url, body) => API.request('PUT', url, body),
  delete: (url) => API.request('DELETE', url),

  // Auth
  me: () => API.get('/api/auth/me'),
  register: (body) => API.post('/api/auth/register', body),
  login: (body) => API.post('/api/auth/login', body),
  logout: () => API.post('/api/auth/logout'),

  // Products
  getProducts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return API.get(`/api/products${q ? '?' + q : ''}`);
  },
  getProduct: (id) => API.get(`/api/products/${id}`),

  // Cart
  getCart: () => API.get('/api/cart'),
  addToCart: (productId, quantity = 1) => API.post('/api/cart', { productId, quantity }),
  updateCart: (productId, quantity) => API.put(`/api/cart/${productId}`, { quantity }),
  removeFromCart: (productId) => API.delete(`/api/cart/${productId}`),

  // Orders
  getOrders: () => API.get('/api/orders'),
  getOrder: (id) => API.get(`/api/orders/${id}`),
  createOrder: (body) => API.post('/api/orders', body),
};
