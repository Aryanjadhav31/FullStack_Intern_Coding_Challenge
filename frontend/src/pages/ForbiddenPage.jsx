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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 text-center">
      <div className="bg-white p-8 rounded-lg max-w-md w-full border border-gray-200 shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-gray-900">403 - Access Forbidden</h1>
        <p className="text-xs text-gray-500">
          You do not have permission to view this page. Access is restricted to authorized roles.
        </p>
        <Link
          to={getHomePath()}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  );
};

export default ForbiddenPage;
