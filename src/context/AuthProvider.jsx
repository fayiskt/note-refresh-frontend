import React, { useMemo, useState, useCallback, useEffect } from 'react';
import AuthContext from './AuthContext';
import {
  setApiAccessToken,
  registerAccessTokenUpdater,
  registerLogoutHandler,
  authClient,
} from '../api/axios';
import { getMe } from '../api/auth';
import useLogout from '../hooks/useLogout';

const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState('');
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const { logout } = useLogout();

  // IMPORTANT: Auth is true if we have a token, even if user is still loading.
  const isAuthenticated = Boolean(accessToken);

  const clearAuth = useCallback(() => {
    setAccessToken('');
    setUser(null);
  }, []);

  // Sync token to axios
  useEffect(() => {
    setApiAccessToken(accessToken);
  }, [accessToken]);

  // Register callbacks (refresh updates token; failed refresh logs out)
  useEffect(() => {
    registerAccessTokenUpdater(setAccessToken);
    registerLogoutHandler(() => {
      logout();
    });
    return () => {
      registerAccessTokenUpdater(null);
      registerLogoutHandler(null);
    };
  }, [logout]);

  // Bootstrap: silent refresh on app start
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const refreshRes = await authClient.get('/auth/refresh');
        const newToken = refreshRes?.data?.accessToken;
        if (!newToken) return;

        setApiAccessToken(newToken);
        if (mounted) setAccessToken(newToken);

        try {
          const me = await getMe();
          if (mounted) setUser(me || null);
        } catch {
          if (mounted) setUser(null);
        }
      } catch {
        // stay logged out
      } finally {
        if (mounted) setIsInitializing(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated,
      isInitializing,
      setUser,
      setAccessToken,
      clearAuth,
    }),
    [user, accessToken, isAuthenticated, isInitializing, clearAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;