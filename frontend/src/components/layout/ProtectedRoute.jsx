import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { hasPermission } from '../../utils/permissions';
import Spinner from '../ui/Spinner';

/**
 * ProtectedRoute
 * Usage 1 (layout wrapper):  <Route element={<ProtectedRoute />}> ... </Route>
 * Usage 2 (permission gate):
 *   <ProtectedRoute module="users" action="view_all"><MyPage /></ProtectedRoute>
 */
const ProtectedRoute = ({ module, action, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (module && action && !hasPermission(user, module, action)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // If children passed (permission-gate mode), render them; otherwise render nested routes
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
