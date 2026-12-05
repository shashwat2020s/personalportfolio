const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'portfolio_admin_token';

export const resumeUrl = `${BASE}/api/resume`;
export const photoUrl = (version) => `${BASE}/api/photo?v=${version}`;

/** Colour themes selectable in the admin panel (CSS lives in styles.css under [data-theme]). */
export const THEMES = [
  { id: 'aurora', name: 'Aurora', colors: ['#a78bfa', '#22d3ee', '#f472b6'] },
  { id: 'emerald', name: 'Emerald', colors: ['#34d399', '#a3e635', '#2dd4bf'] },
  { id: 'sunset', name: 'Sunset', colors: ['#fb923c', '#facc15', '#f43f5e'] },
  { id: 'ocean', name: 'Ocean', colors: ['#60a5fa', '#22d3ee', '#818cf8'] },
  { id: 'rose', name: 'Rose', colors: ['#f472b6', '#c084fc', '#fb7185'] },
];

export const applyTheme = (id) => { document.documentElement.dataset.theme = id || 'aurora'; };

export const auth = {
  get token() { return localStorage.getItem(TOKEN_KEY); },
  set(token) { localStorage.setItem(TOKEN_KEY, token); },
  clear() { localStorage.removeItem(TOKEN_KEY); },
};

async function request(path, { method = 'GET', body, admin = false, raw = false } = {}) {
  const headers = {};
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (admin && auth.token) headers.Authorization = `Bearer ${auth.token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  });

  if (res.status === 401 && admin) {
    auth.clear();
    window.dispatchEvent(new Event('portfolio:logout'));
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try { message = (await res.json()).error || message; } catch { /* not json */ }
    throw new Error(message);
  }
  if (raw || res.status === 204) return res;
  return res.json();
}

export const api = {
  profile: () => request('/api/profile'),
  sections: () => request('/api/sections'),
  resumeInfo: () => request('/api/resume/info'),
  contact: (data) => request('/api/contact', { method: 'POST', body: data }),
  trackVisit: () => request('/api/track/visit', { method: 'POST' }).catch(() => {}),
  login: (username, password) => request('/api/auth/login', { method: 'POST', body: { username, password } }),

  admin: {
    sectionTypes: () => request('/api/admin/section-types', { admin: true }),
    stats: () => request('/api/admin/stats', { admin: true }),
    uploadPhoto: (file) => {
      const fd = new FormData();
      fd.append('file', file);
      return request('/api/admin/photo', { method: 'POST', body: fd, admin: true });
    },
    deletePhoto: () => request('/api/admin/photo', { method: 'DELETE', admin: true }),
    saveProfile: (p) => request('/api/admin/profile', { method: 'PUT', body: p, admin: true }),
    sections: () => request('/api/admin/sections', { admin: true }),
    createSection: (s) => request('/api/admin/sections', { method: 'POST', body: s, admin: true }),
    updateSection: (id, s) => request(`/api/admin/sections/${id}`, { method: 'PUT', body: s, admin: true }),
    deleteSection: (id) => request(`/api/admin/sections/${id}`, { method: 'DELETE', admin: true }),
    reorderSections: (ids) => request('/api/admin/sections/reorder', { method: 'PUT', body: ids, admin: true }),
    addItem: (sectionId, item) => request(`/api/admin/sections/${sectionId}/items`, { method: 'POST', body: item, admin: true }),
    updateItem: (id, item) => request(`/api/admin/items/${id}`, { method: 'PUT', body: item, admin: true }),
    deleteItem: (id) => request(`/api/admin/items/${id}`, { method: 'DELETE', admin: true }),
    reorderItems: (sectionId, ids) => request(`/api/admin/sections/${sectionId}/items/reorder`, { method: 'PUT', body: ids, admin: true }),
    uploadResume: (file) => {
      const fd = new FormData();
      fd.append('file', file);
      return request('/api/admin/resume', { method: 'POST', body: fd, admin: true });
    },
    messages: () => request('/api/admin/messages', { admin: true }),
    markSeen: (id) => request(`/api/admin/messages/${id}/seen`, { method: 'PUT', admin: true }),
    deleteMessage: (id) => request(`/api/admin/messages/${id}`, { method: 'DELETE', admin: true }),
  },
};

export const splitTags = (tags) => (tags || '').split(',').map((t) => t.trim()).filter(Boolean);
export const splitLines = (text) => (text || '').split('\n').map((t) => t.trim()).filter(Boolean);
