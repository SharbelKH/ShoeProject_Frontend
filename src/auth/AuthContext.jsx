import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { apiRequest } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const location = useLocation();
  const [auth, setAuth] = useState({ status: 'loading', user: null, error: '', routeKey: null });
  const requestNumber = useRef(0);

  // Only /user/me can establish that the browser has a valid session.
  const checkSession = useCallback(async () => {
    const currentRequest = ++requestNumber.current;
    setAuth({ status: 'loading', user: null, error: '', routeKey: location.key });
    try {
      const user = await apiRequest('/user/me', { protectedRequest: true });
      if (currentRequest === requestNumber.current) {
        setAuth({ status: 'authenticated', user, error: '', routeKey: location.key });
        return user;
      }
    } catch (error) {
      if (currentRequest === requestNumber.current) {
        setAuth({ status: error.status === 401 ? 'anonymous' : 'error', user: null,
          error: error.message, routeKey: location.key });
      }
    }
    return null;
  }, [location.key]);

  const clearSession = useCallback(() => {
    ++requestNumber.current; // Ignore older requests that finish after logout.
    setAuth({ status: 'anonymous', user: null, error: '', routeKey: location.key });
  }, [location.key]);

  useEffect(() => {
    checkSession();
    const hidePrivateContent = () => {
      ++requestNumber.current;
      setAuth({ status: 'loading', user: null, error: '', routeKey: null });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') hidePrivateContent();
      else checkSession();
    };
    window.addEventListener('auth:expired', clearSession);
    window.addEventListener('focus', checkSession);
    window.addEventListener('blur', hidePrivateContent);
    window.addEventListener('pageshow', checkSession);
    window.addEventListener('pagehide', hidePrivateContent);
    window.addEventListener('popstate', hidePrivateContent);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      ++requestNumber.current;
      window.removeEventListener('auth:expired', clearSession);
      window.removeEventListener('focus', checkSession);
      window.removeEventListener('blur', hidePrivateContent);
      window.removeEventListener('pageshow', checkSession);
      window.removeEventListener('pagehide', hidePrivateContent);
      window.removeEventListener('popstate', hidePrivateContent);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [checkSession, clearSession]);

  // A new history entry must be checked before it can show private content.
  const currentAuth = auth.routeKey === location.key ? auth : { status: 'loading', user: null, error: '' };
  return <AuthContext.Provider value={{ ...currentAuth, checkSession, clearSession }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
