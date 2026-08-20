import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './Spinner';
import { UserBlockedCard } from './UserBlockedCard';

export function ProtectedRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();

  // Display full-screen loading spinner while verifying JWT token on page refresh
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="p-8 bg-slate-900/60 border border-slate-800 rounded-2xl text-center space-y-3 shadow-2xl">
          <Spinner size="lg" color="indigo" label="Verifying security session..." />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.isBlocked) {
    return <UserBlockedCard />;
  }

  return children || <Outlet />;
}
