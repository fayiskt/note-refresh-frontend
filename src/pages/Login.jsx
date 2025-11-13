import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import { login as loginApi } from '../api/auth';
import useAuth from '../context/useAuth';

const Login = () => {
  const navigate = useNavigate();
  const { setAccessToken, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);

  const handleLogin = async (formData) => {
    setError(null);
    setLoading(true);
    try {
      const res = await loginApi(formData);
      // Expected: { success, message, accessToken, user }
      if (res?.success) {
        setAccessToken(res.accessToken || '');
        setUser(res.user || null);
        navigate('/');
      } else {
        setError(res?.message || 'Login failed.');
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Login failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <LoginForm
        onSubmit={handleLogin}
        loading={loading}
        error={error}
      />
      <p className="mt-4 text-sm text-gray-600">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-blue-600 hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
};

export default Login;