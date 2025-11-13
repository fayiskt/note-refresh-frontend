import React from 'react';
import useAuth from '../context/useAuth';

const Home = () => {
  const { user } = useAuth();
  const displayName = user?.username || '';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <h1 className="text-3xl font-semibold">
        Welcome{displayName ? `, ${displayName}` : ''}
      </h1>
    </div>
  );
};

export default Home;