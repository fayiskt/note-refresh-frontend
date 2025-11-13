import { createContext } from 'react';

/**
 * AuthContext now only holds auth state (user + accessToken) and basic mutators.
 * No API calls (login/register) are performed inside the provider.
 */
const AuthContext = createContext({
  user: null,
  accessToken: '',
  isAuthenticated: false,
  // state helpers
  setUser: () => {},
  setAccessToken: () => {},
  clearAuth: () => {},
});

export default AuthContext;