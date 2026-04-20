// public/js/api.js - Base API utility
const API_BASE = '/api';

function getToken() { return localStorage.getItem('cc_token'); }
function setToken(t) { localStorage.setItem('cc_token', t); }
function clearToken() { localStorage.removeItem('cc_token'); localStorage.removeItem('cc_user'); }
function getUser() { try { return JSON.parse(localStorage.getItem('cc_user')); } catch { return null; } }
function setUser(u) { localStorage.setItem('cc_user', JSON.stringify(u)); }

async function apiCall(method, endpoint, data = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  const token = getToken();
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (data && method !== 'GET') opts.body = JSON.stringify(data);
  try {
    const res = await fetch(API_BASE + endpoint, opts);
    const json = await res.json();
    if (res.status === 401) { clearToken(); window.location.href = '/login.html'; return; }
    return json;
  } catch (err) {
    return { success: false, message: 'Network error. Please try again.' };
  }
}

function requireAuth() {
  if (!getToken()) { window.location.href = '/login.html'; return false; }
  return true;
}

function redirectIfLoggedIn() {
  if (getToken()) { window.location.href = '/dashboard.html'; }
}

// Toast notifications
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.4s'; setTimeout(() => toast.remove(), 400); }, 3500);
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
}
