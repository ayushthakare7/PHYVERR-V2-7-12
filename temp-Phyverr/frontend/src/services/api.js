const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path, options = {}, token) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || payload.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    error.payload = payload;
    throw error;
  }
  return payload;
}

const post = (path, body, token) => request(path, { method: 'POST', body: JSON.stringify(body) }, token);

export const authApi = {
  login: (body) => post('/api/auth/login', body),
  register: (body) => post('/api/auth/register', body),
  verifyEmail: (body) => post('/api/auth/verify-email', body),
  verifyPhone: (body) => post('/api/auth/verify-phone', body),
  resendOtp: (body) => post('/api/auth/resend-otp', body),
  refresh: (refreshToken) => post('/api/auth/refresh', { refreshToken }),
  logout: (refreshToken) => post('/api/auth/logout', { refreshToken }),
  me: (accessToken) => request('/api/auth/me', {}, accessToken),
};

export { API_BASE_URL };
