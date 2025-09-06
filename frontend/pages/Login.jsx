import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLoginStatus } from '../api';

const Login = () => {
  const navigate = useNavigate();

  useEffect(() => {
    getLoginStatus().then(data => {
      if (data.loggedIn) {
        navigate('/dashboard');
      }
    });
  }, [navigate]);

  const handleLogin = () => {
    window.location.href = 'http://localhost:5000/auth/google';
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Family Expense Regulator</h1>
      <button
        onClick={handleLogin}
        className="bg-blue-600 text-white px-6 py-2 rounded shadow hover:bg-blue-700"
      >
        Sign in with Google
      </button>
    </div>
  );
};

export default Login;
