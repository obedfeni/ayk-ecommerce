import { useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { generateCsrfToken } from '@/lib/security';

export function useAuth() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!localStorage.getItem('ayk_token');

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const csrfToken = generateCsrfToken();
      localStorage.setItem('ayk_csrf', csrfToken);
      const { data } = await api.post('/auth/login', { username, password, csrfToken });
      if (data.success) {
        localStorage.setItem('ayk_token', data.data.token);
        return true;
      }
      setError('Login failed');
      return false;
    } catch (e: any) {
      setError(e.response?.data?.error || 'Login failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('ayk_token');
    localStorage.removeItem('ayk_csrf');
  }, []);

  return { login, logout, isLoading, error, isAuthenticated };
}
