import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getLoginStatus } from '../api';

const ProtectedRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    getLoginStatus().then(data => {
      setLoggedIn(data.loggedIn);
      setLoading(false);
    });
  }, []);

  if (loading) return <div>Loading...</div>;
  if (!loggedIn) return <Navigate to="/" replace />;
  return children;
};

export default ProtectedRoute;
