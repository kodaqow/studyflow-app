const API_BASE = '/api';
const TOKEN_KEY = 'sf_token';
const USER_KEY = 'sf_user';

function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function redirectByRole(user) {
  if (!user) {
    window.location.href = '/html/auth.html';
    return;
  }
  if (user.role === 'teacher') {
    window.location.href = '/lecturer/lecturer-dashboard.html';
  } else {
    window.location.href = '/student/student-dashboard.html';
  }
}

function requireAuth(expectedRole = null) {
  const token = getToken();
  const user = getUser();

  if (!token || !user) {
    clearSession();
    window.location.href = '/html/auth.html';
    return null;
  }

  if (expectedRole && user.role !== expectedRole) {
    redirectByRole(user);
    return null;
  }

  return user;
}

function logout() {
  clearSession();
  window.location.href = '/html/auth.html';
}

async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Pokud token vyprsel na chranenem endpointu, odhlaseme uzivatele
    if ((response.status === 401 || response.status === 403) && !endpoint.startsWith('/auth/login')) {
      clearSession();
      window.location.href = '/html/auth.html';
    }
    throw new Error(data.error || `Chyba požadavku (${response.status})`);
  }

  return data;
}