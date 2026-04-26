export function getAuthToken() {
  return localStorage.getItem('qpg_token') || '';
}

export function setAuthToken(token) {
  if (!token) {
    localStorage.removeItem('qpg_token');
    return;
  }
  localStorage.setItem('qpg_token', token);
}

export async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = { ...(options.headers || {}) };

  if (!headers['Content-Type'] && options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  return res;
}
