import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import RegisterForm from '../components/RegisterForm';
import { register as registerApi } from '../api/auth';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const handleRegister = async (formData) => {
    setError(null);
    setSuccessMessage(null);
    setLoading(true);
    try {
      const res = await registerApi(formData);
      // Backend expected: { success: true, message: "User registered successfully" }
      if (res?.success) {
        setSuccessMessage(res.message || 'Registered successfully.');
        // Small delay for UX (optional), then redirect
        setTimeout(() => {
          navigate('/login');
        }, 800);
      } else {
        setError(res?.message || 'Registration failed.');
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Registration failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <RegisterForm
        onSubmit={handleRegister}
        loading={loading}
        error={error}
        successMessage={successMessage}
      />
      <p className="mt-4 text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-600 hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
};

export default Register;