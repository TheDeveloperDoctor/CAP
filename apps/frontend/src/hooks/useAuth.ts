import { useCallback, useEffect, useState } from 'react';
import { ApiContainer } from '../lib/api/ApiContainer';
import { ApiError } from '../errors/ApiError';
import type { AuthUser } from '../domain/AuthDtos';

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string;
}

export interface AuthApi extends AuthState {
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  refresh(): Promise<void>;
}

const INITIAL: AuthState = { user: null, loading: true, error: '' };

export function useAuth(): AuthApi {
  const [state, setState] = useState<AuthState>(INITIAL);

  const refresh = useCallback(async () => {
    try {
      const res = await ApiContainer.auth.me();
      setState({ user: res.user, loading: false, error: '' });
    } catch {
      setState({ user: null, loading: false, error: '' });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const res = await ApiContainer.auth.login({ email, password });
      setState({ user: res.user, loading: false, error: '' });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Login failed';
      setState({ user: null, loading: false, error: message });
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await ApiContainer.auth.logout();
    } finally {
      setState({ user: null, loading: false, error: '' });
    }
  }, []);

  return { ...state, login, logout, refresh };
}
