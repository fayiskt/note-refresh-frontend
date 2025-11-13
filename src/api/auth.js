import { authClient, api } from './axios';

// Auth API wrappers
export async function login(credentials) {
  // credentials: { email, password }
  const res = await authClient.post('/auth/login', credentials);
  // Expect: { accessToken, user: { id, name, email, role } }
  return res.data;
}

export async function register(data) {
  // data: { username, name, email, password }
  const res = await authClient.post('/auth/register', data);
  return res.data;
}

export async function getMe() {
  const res = await api.get('/auth/me');
  return res.data;
}

export async function logout() {
  const res = await authClient.post('/auth/logout');
  return res.data;
}