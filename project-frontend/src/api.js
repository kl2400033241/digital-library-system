// Backend base URL comes from the build-time environment (VITE_API_BASE_URL).
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

const TOKEN_KEY = 'library.token';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable (private mode); session will not persist
  }
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

let unauthorizedHandler = null;
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

async function request(path, { method = 'GET', body, form, raw = false, auth = true } = {}) {
  const headers = {};
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that the backend is running.');
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.message) message = data.message;
    } catch {
      // non-JSON error body
    }
    if (response.status === 401 && auth && token && unauthorizedHandler) unauthorizedHandler();
    if (response.status === 403) message = 'You do not have permission to do that.';
    throw new ApiError(response.status, message);
  }

  if (raw) return response;
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function query(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  health: () => request('/api/health', { auth: false }),

  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  register: (fullName, email, password) =>
    request('/api/auth/register', { method: 'POST', body: { fullName, email, password }, auth: false }),
  me: () => request('/api/auth/me'),

  searchResources: (params) => request(`/api/resources${query(params)}`),
  myResources: () => request('/api/resources/mine'),
  subjects: () => request('/api/resources/subjects'),
  types: () => request('/api/resources/types'),
  getResource: (id) => request(`/api/resources/${id}`),
  createResource: (formData) => request('/api/resources', { method: 'POST', form: formData }),
  updateResource: (id, data) => request(`/api/resources/${id}`, { method: 'PUT', body: data }),
  setResourceStatus: (id, status) => request(`/api/resources/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteResource: (id) => request(`/api/resources/${id}`, { method: 'DELETE' }),

  async downloadResource(id, fallbackName) {
    const response = await request(`/api/resources/${id}/download`, { raw: true });
    const disposition = response.headers.get('Content-Disposition') || '';
    const utf8 = disposition.match(/filename\*=UTF-8''([^;]+)/i);
    const plain = disposition.match(/filename="?([^";]+)"?/i);
    const fileName = utf8 ? decodeURIComponent(utf8[1]) : plain ? plain[1] : fallbackName || 'download';
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  bookmarks: () => request('/api/bookmarks'),
  addBookmark: (resourceId) => request(`/api/bookmarks/${resourceId}`, { method: 'POST' }),
  removeBookmark: (resourceId) => request(`/api/bookmarks/${resourceId}`, { method: 'DELETE' }),

  resourceFeedback: (resourceId) => request(`/api/resources/${resourceId}/feedback`),
  submitFeedback: (resourceId, rating, comment) =>
    request(`/api/resources/${resourceId}/feedback`, { method: 'POST', body: { rating, comment } }),

  adminStats: () => request('/api/admin/stats'),
  adminUsers: () => request('/api/admin/users'),
  adminUpdateUser: (id, changes) => request(`/api/admin/users/${id}`, { method: 'PATCH', body: changes }),
  adminDeleteUser: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),
  adminFeedback: (page = 0) => request(`/api/admin/feedback${query({ page, size: 20 })}`),
  adminModerateFeedback: (id, hidden) => request(`/api/admin/feedback/${id}`, { method: 'PATCH', body: { hidden } }),
  adminDeleteFeedback: (id) => request(`/api/admin/feedback/${id}`, { method: 'DELETE' }),
};
