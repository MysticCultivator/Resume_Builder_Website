// Thin wrapper around fetch() that attaches the JWT and centralizes error handling.

const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('rb_token');
}
function setToken(token) {
  localStorage.setItem('rb_token', token);
}
function clearToken() {
  localStorage.removeItem('rb_token');
  localStorage.removeItem('rb_user');
}
function getStoredUser() {
  const raw = localStorage.getItem('rb_user');
  return raw ? JSON.parse(raw) : null;
}
function setStoredUser(user) {
  localStorage.setItem('rb_user', JSON.stringify(user));
}

async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  let data = {};
  try { data = await res.json(); } catch (_) { /* no body */ }

  if (!res.ok) {
    if (res.status === 401) {
      clearToken();
    }
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

// Redirects to login.html if there is no token. Call at the top of protected pages.
function requireAuthOrRedirect() {
  if (!getToken()) {
    window.location.href = 'login.html';
  }
}
