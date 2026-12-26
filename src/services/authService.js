import { apiRequest } from './apiClient.js';

export async function loginUser({ username, password }) {
  const cleanUser = (username || '').trim();
  const cleanPass = password || '';
  if (!cleanUser || !cleanPass) {
    throw new Error('Please enter both email/username and password.');
  }

  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { username: cleanUser, password: cleanPass },
  });
}

export async function signupUser({ firstName, lastName, email, password }) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: { firstName, lastName, email, password },
  });
}

export async function fetchCurrentUser(token) {
  return apiRequest('/api/auth/me', { token });
}
