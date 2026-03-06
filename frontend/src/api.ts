import { Preferences, User } from './types';

const API_URL = 'http://localhost:4000/api';

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const token = localStorage.getItem('badbit-token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {})
    }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(body.message || 'Request error');
  }

  return response.json() as Promise<T>;
};

export const api = {
  login: (email: string, password: string) => request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (email: string, password: string) => request<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => request<User>('/me'),
  updatePreferences: (payload: Partial<Preferences>) => request<{ preferences: Preferences }>('/me/preferences', { method: 'PATCH', body: JSON.stringify(payload) }),
  importHands: (source: 'file' | 'paste', rawText: string) => request<{ sessionId: string; handCount: number; platform: string; preview: unknown }>('/import', { method: 'POST', body: JSON.stringify({ source, rawText }) }),
  listHands: (search: string, page: number) => request<{ items: unknown[]; total: number; page: number; perPage: number }>(`/hands?search=${encodeURIComponent(search)}&page=${page}`),
  getHand: (id: string) => request<unknown>(`/hands/${id}`),
  dashboard: () => request<unknown>('/dashboard')
};
