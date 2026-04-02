// ============================================================
// API Service — connects frontend to Spring Boot backend
// Base URL: http://localhost:5000
// ============================================================

const BASE_URL = 'https://indian-heritage-backend-7ezt.onrender.com/api';
// ── Token helpers ────────────────────────────────────────────
export const getToken = (): string | null => localStorage.getItem('jwt_token');
export const setToken = (token: string) => localStorage.setItem('jwt_token', token);
export const removeToken = () => {
  localStorage.removeItem('jwt_token');
  localStorage.removeItem('currentUser');
};

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});

const jsonHeaders = () => ({
  'Content-Type': 'application/json',
});

// ── Generic fetch wrapper ────────────────────────────────────
const request = async (url: string, options: RequestInit) => {
  const response = await fetch(`${BASE_URL}${url}`, options);
  return await response.json();
};

// ============================================================
// AUTH API
// ============================================================
export const authAPI = {
  signup: (payload: { name: string; email: string; password: string; phone?: string; state?: string }) =>
    request('/auth/signup', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string }) =>
    request('/auth/login', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify(payload) }),

  verifyOtp: (payload: { email: string; otp: string }) =>
    request('/auth/verify-otp', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify(payload) }),

  getMe: () =>
    request('/auth/me', { method: 'GET', headers: authHeaders() }),
};

// ============================================================
// HERITAGE SITES API
// ============================================================
export const sitesAPI = {
  getAll: (state?: string) =>
    request(`/heritage-sites${state ? `?state=${encodeURIComponent(state)}` : ''}`, { method: 'GET', headers: jsonHeaders() }),

  getById: (id: string) =>
    request(`/heritage-sites/${id}`, { method: 'GET', headers: jsonHeaders() }),

  getStates: () =>
    request('/heritage-sites/states/list', { method: 'GET', headers: jsonHeaders() }),
};

// ============================================================
// BOOKINGS API
// ============================================================
export const bookingsAPI = {
  create: (payload: {
    siteId: string;
    siteName: string;
    location: string;
    state: string;
    image: string;
    visitDate: string;
    visitors: number;
    amount: number;
  }) =>
    request('/bookings', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) }),

  getMyBookings: () =>
    request('/bookings/me', { method: 'GET', headers: authHeaders() }),

  cancel: (id: number) =>
    request(`/bookings/${id}/cancel`, { method: 'PATCH', headers: authHeaders() }),
};

// ============================================================
// ARTISANS API
// ============================================================
export const artisansAPI = {
  getAll: (state?: string, craft?: string) => {
    const params = new URLSearchParams();
    if (state) params.append('state', state);
    if (craft) params.append('craft', craft);
    const query = params.toString();
    return request(`/artisans${query ? `?${query}` : ''}`, { method: 'GET', headers: jsonHeaders() });
  },

  register: (payload: {
    name: string;
    craft: string;
    state: string;
    location: string;
    experience: string;
    phone: string;
    email: string;
    specialty?: string;
  }) =>
    request('/artisans', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) }),
};
