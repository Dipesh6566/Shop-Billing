import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Restricts access to routes based on authentication status and optional admin role
// Prevents unauthenticated users from accessing protected app features
const ProtectedRoute = ({ adminOnly = false }) => {
  const { user, token, loading, isAdmin } = useAuth();

  // Show a simple loading state while checking saved localStorage authentication
  if (loading) {
    return <div className="loading-container">Verifying session...</div>;
  }

  // If no token or user exists, redirect to login page
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // If this route is restricted to admins and current user is not admin, redirect to products
  if (adminOnly && !isAdmin) {
    return <Navigate to="/products" replace />;
  }

  // Render child routes if all authentication checks succeed
  return <Outlet />;
};

export default ProtectedRoute;
