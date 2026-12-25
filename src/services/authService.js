import { request } from './api';

const post = (body) => ({ method: 'POST', body: JSON.stringify(body) });

export const authService = {
  signUp: (details) => request('/api/auth/sign-up', post(details)),
  signIn: (credentials) => request('/api/auth/sign-in', post(credentials)),
  currentUser: () => request('/api/auth/me'),
};
