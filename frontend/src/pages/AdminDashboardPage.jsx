import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Store, Star, UserPlus, ShoppingBag, ShieldCheck, RefreshCw } from 'lucide-react';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-rose-400" />
            <h1 className="text-2xl font-extrabold text-white tracking-tight">System Admin Console</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">Platform-wide executive metrics, user governance & store administration</p>
        </div>

        <button
          onClick={fetchStats}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="Total Registered Users"
          value={loading ? '...' : stats.totalUsers}
          icon={Users}
          color="indigo"
          subtitle="Admins, Store Owners & Customers"
        />
        <StatCard
          title="Total Active Stores"
          value={loading ? '...' : stats.totalStores}
          icon={Store}
          color="emerald"
          subtitle="Registered retail outlets"
        />
        <StatCard
          title="Total Ratings Submitted"
          value={loading ? '...' : stats.totalRatings}
          icon={Star}
          color="amber"
          subtitle="Customer ratings recorded"
        />
      </div>

      {/* Admin Quick Action Shortcuts */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-base font-extrabold text-white tracking-tight">Administrative Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/admin/users?action=create"
            className="p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 text-left transition-all hover:scale-[1.02] group"
          >
            <UserPlus className="w-6 h-6 text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
            <h3 className="text-sm font-bold text-white">Add New User</h3>
            <p className="text-[11px] text-slate-400 mt-1">Create Admin, Owner, or Customer</p>
          </Link>

          <Link
            to="/admin/stores?action=create"
            className="p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 text-left transition-all hover:scale-[1.02] group"
          >
            <ShoppingBag className="w-6 h-6 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
            <h3 className="text-sm font-bold text-white">Add New Store</h3>
            <p className="text-[11px] text-slate-400 mt-1">Register new store & link owner</p>
          </Link>

          <Link
            to="/admin/users"
            className="p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 text-left transition-all hover:scale-[1.02] group"
          >
            <Users className="w-6 h-6 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
            <h3 className="text-sm font-bold text-white">Manage Users List</h3>
            <p className="text-[11px] text-slate-400 mt-1">Filter, sort & view user details</p>
          </Link>

          <Link
            to="/admin/stores"
            className="p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 text-left transition-all hover:scale-[1.02] group"
          >
            <Store className="w-6 h-6 text-rose-400 mb-2 group-hover:scale-110 transition-transform" />
            <h3 className="text-sm font-bold text-white">Manage Stores List</h3>
            <p className="text-[11px] text-slate-400 mt-1">Filter, sort & overall ratings</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
