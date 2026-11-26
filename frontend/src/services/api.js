// API configuration and communication service
const API_BASE_URL = 'http://127.0.0.1:8000/api';

/**
 * Universal fetch wrapper that automatically handles:
 * - JSON serialization & deserialization
 * - Bearer authorization header injection from localStorage
 * - Structured error handling
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('shopease_token');

  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers || {}),
    },
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, config);

    // If unauthorized or token expired, trigger logout cleanup
    if (response.status === 401) {
      // Don't auto-redirect on login attempt failure
      if (!endpoint.includes('/auth/login')) {
        localStorage.removeItem('shopease_token');
        localStorage.removeItem('shopease_user');
      }
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg = data?.detail || response.statusText || 'Request failed';
      throw new Error(errorMsg);
    }

    return data;
  } catch (error) {
    console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, error.message);
    throw error;
  }
}

// ----------------- Auth API -----------------
export const authAPI = {
  register: (userData) => apiRequest('/auth/register', { method: 'POST', body: userData }),
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  getProfile: () => apiRequest('/auth/me'),
  updateProfile: (profileData) => apiRequest('/auth/profile', { method: 'PUT', body: profileData }),
};

// ----------------- Products & Categories API -----------------
export const productAPI = {
  getCategories: () => apiRequest('/products/categories'),
  getProducts: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.featured !== undefined) query.append('featured', params.featured);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest(`/products${qs}`);
  },
  getProductById: (id) => apiRequest(`/products/${id}`),
};

// ----------------- Cart API -----------------
export const cartAPI = {
  getCart: () => apiRequest('/cart'),
  addItem: (productId, quantity = 1) => apiRequest('/cart/items', { method: 'POST', body: { product_id: productId, quantity } }),
  updateQuantity: (itemId, quantity) => apiRequest(`/cart/items/${itemId}`, { method: 'PUT', body: { quantity } }),
  removeItem: (itemId) => apiRequest(`/cart/items/${itemId}`, { method: 'DELETE' }),
  clearCart: () => apiRequest('/cart', { method: 'DELETE' }),
};

// ----------------- Orders API -----------------
export const orderAPI = {
  checkout: (orderData) => apiRequest('/orders', { method: 'POST', body: orderData }),
  getMyOrders: () => apiRequest('/orders'),
  getOrderDetails: (orderId) => apiRequest(`/orders/${orderId}`),
  cancelOrder: (orderId) => apiRequest(`/orders/${orderId}/cancel`, { method: 'PUT' }),
};

// ----------------- Admin API -----------------
export const adminAPI = {
  getDashboardStats: () => apiRequest('/admin/dashboard'),
  createProduct: (productData) => apiRequest('/admin/products', { method: 'POST', body: productData }),
  updateProduct: (productId, productData) => apiRequest(`/admin/products/${productId}`, { method: 'PUT', body: productData }),
  updateStock: (productId, stockQuantity) => apiRequest(`/admin/products/${productId}/stock`, { method: 'PATCH', body: { stock_quantity: stockQuantity } }),
  deleteProduct: (productId) => apiRequest(`/admin/products/${productId}`, { method: 'DELETE' }),
  getAllOrders: () => apiRequest('/admin/orders'),
  updateOrderStatus: (orderId, status) => apiRequest(`/admin/orders/${orderId}/status`, { method: 'PATCH', body: { status } }),
};
