
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store.ts';
import { RoleType } from '../types.ts';
import { PageLoader } from './ui.tsx';

interface ProtectedRouteProps {
  allowedRoles?: RoleType[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user, isLoading } = useSelector((state: RootState) => state.auth);
  const location = useLocation();

  // If App.tsx global loader is not active, but this specific guard is, show local loader
  if (isLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    // Save the attempted URL for redirection after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Log forbidden access attempts
    console.warn(`[Access Denied]: User ${user.email} (${user.role}) attempted to access ${location.pathname}`);
    return <Navigate to="/app/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
