import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore, UNAUTHORIZED_EVENT } from '../lib/api.js';

const AuthContext = createContext(null);

/** status: 'checking' while a saved token is verified, then 'in' or 'out'. */
export function AuthProvider({ children }) {
  const [status, setStatus] = useState(tokenStore.get() ? 'checking' : 'out');

  useEffect(() => {
    if (status !== 'checking') return;
    api
      .me()
      .then(() => setStatus('in'))
      .catch(() => setStatus('out'));
  }, [status]);

  useEffect(() => {
    const onUnauthorized = () => setStatus('out');
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (pin) => {
    const { token } = await api.login(pin);
    tokenStore.set(token);
    setStatus('in');
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setStatus('out');
  }, []);

  const value = useMemo(() => ({ status, login, logout }), [status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
