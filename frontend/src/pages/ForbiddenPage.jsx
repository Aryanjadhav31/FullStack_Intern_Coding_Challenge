import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ForbiddenPage = () => {
  const { role } = useAuth();

  const getHomePath = () => {
    if (role === 'ADMIN') return '/admin';
    if (role === 'STORE_OWNER') return '/owner';
    return '/stores';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 text-center">
      <div className="glass-panel p-10 rounded-3xl max-w-md w-full border border-slate-800 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-white">403 - Access Forbidden</h1>
        <p className="text-xs text-slate-400">
          You do not have permission to view this page. Access is restricted to authorized roles.
        </p>
        <Link
          to={getHomePath()}
          className="inline-flex items-center space-x-2 px-5 py-2.5 gradient-btn text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  );
};

export default ForbiddenPage;
