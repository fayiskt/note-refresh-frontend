import React from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../context/useAuth';
import useLogout from '../hooks/useLogout';

const Navbar = () => {
  const { isAuthenticated } = useAuth();
  const { logout } = useLogout();

  return (
    <nav className="w-full bg-white border-b">
      <div className="max-w-6xl mx-auto h-14 px-4 flex items-center justify-between">
        {/* Left: Home */}
        <Link to="/" className="text-lg font-semibold text-gray-900 hover:text-blue-600">
          Home
        </Link>

        {/* Right: Auth actions */}
        <div className="flex items-center gap-4">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="text-gray-700 hover:text-blue-600 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded transition"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/profile"
                className="text-gray-700 hover:text-blue-600 transition"
              >
                Profile
              </Link>
              <button
                onClick={logout}
                className="text-red-600 hover:text-red-700 transition"
                type="button"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;