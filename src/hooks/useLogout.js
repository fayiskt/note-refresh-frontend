import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../context/useAuth';
import { logout as apiLogout } from '../api/auth';

/**
 * useLogout hook
 * - Calls backend /auth/logout
 * - Clears auth context (accessToken + user)
 * - Redirects to /login regardless of API success
 */
export default function useLogout() {
  const { clearAuth } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const logout = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      await apiLogout(); // Expected: { success: true, message: 'Logged out successfully' }
    } catch {
      // Ignore errors: still clear client state
    } finally {
      clearAuth();
      setLoading(false);
      navigate('/login');
    }
  }, [clearAuth, navigate, loading]);

  return { logout, loading };
}