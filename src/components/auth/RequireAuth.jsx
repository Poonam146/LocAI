import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../context/AppStore';

export const RequireAuth = ({ children, adminOnly = false }) => {
  const { user, authReady } = useAppStore();
  const location = useLocation();

  if (!authReady) return <div className="py-24 text-center text-sm text-slate-500">Loading…</div>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-2">
        <h1 className="text-xl font-bold text-slate-900">Admins only</h1>
        <p className="text-sm text-slate-500">Your account doesn’t have access to this page.</p>
      </div>
    );
  }
  return children;
};

export default RequireAuth;
