import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Store, Star, UserPlus, ShoppingBag } from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/admin/dashboard');
      setStats(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-xs text-gray-500 mt-0.5">Overview of users, stores and ratings.</p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Total Users"
          value={loading ? '...' : stats.totalUsers}
          icon={Users}
          subtitle="Admins, Store Owners & Customers"
        />
        <StatCard
          title="Total Stores"
          value={loading ? '...' : stats.totalStores}
          icon={Store}
          subtitle="Registered stores"
        />
        <StatCard
          title="Total Ratings"
          value={loading ? '...' : stats.totalRatings}
          icon={Star}
          subtitle="Submitted ratings"
        />
      </div>

      {/* Admin Actions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-gray-900">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/admin/users?action=create"
            className="p-4 rounded-md border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50/30 transition-colors group"
          >
            <UserPlus className="w-5 h-5 text-indigo-600 mb-2" />
            <h3 className="text-xs font-bold text-gray-900">Add User</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Create Admin, Owner, or Customer</p>
          </Link>

          <Link
            to="/admin/stores?action=create"
            className="p-4 rounded-md border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50/30 transition-colors group"
          >
            <ShoppingBag className="w-5 h-5 text-indigo-600 mb-2" />
            <h3 className="text-xs font-bold text-gray-900">Add Store</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Register store & link owner</p>
          </Link>

          <Link
            to="/admin/users"
            className="p-4 rounded-md border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50/30 transition-colors group"
          >
            <Users className="w-5 h-5 text-indigo-600 mb-2" />
            <h3 className="text-xs font-bold text-gray-900">Users Directory</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Filter, sort & view users</p>
          </Link>

          <Link
            to="/admin/stores"
            className="p-4 rounded-md border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50/30 transition-colors group"
          >
            <Store className="w-5 h-5 text-indigo-600 mb-2" />
            <h3 className="text-xs font-bold text-gray-900">Stores Directory</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Filter, sort & view stores</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
