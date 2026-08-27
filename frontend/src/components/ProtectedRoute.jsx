import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wrap any route element: `<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>`
// - No roles prop => any authenticated user may view it.
// - roles provided => only those roles may view it; others get redirected home.
const ProtectedRoute = ({ children, roles }) => {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
