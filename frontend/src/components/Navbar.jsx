import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Store,
  Users,
  LayoutDashboard,
  LogOut,
  KeyRound,
  ShoppingBag,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Badge from './Badge';
import UpdatePasswordModal from './UpdatePasswordModal';

export const Navbar = () => {
  const { user, role, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="sticky top-0 z-40 glass-panel border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Platform Name */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl gradient-btn flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Store className="w-5 h-5 text-white" />
              </div>
              <div>
                <Link to="/" className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                  <span>Store Rating</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 font-bold border border-indigo-500/30">
                    Platform
                  </span>
                </Link>
                <p className="text-[10px] text-slate-400 font-medium">Full-Stack Enterprise Rating Engine</p>
              </div>
            </div>

            {/* Navigation Links based on role */}
            <div className="hidden md:flex items-center space-x-1">
              {role === 'ADMIN' && (
                <>
                  <Link
                    to="/admin"
                    className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive('/admin')
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/admin/users"
                    className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive('/admin/users')
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Users</span>
                  </Link>
                  <Link
                    to="/admin/stores"
                    className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive('/admin/stores')
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Stores</span>
                  </Link>
                </>
              )}

              {role === 'STORE_OWNER' && (
                <Link
                  to="/owner"
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive('/owner')
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Store Dashboard</span>
                </Link>
              )}

              {role === 'NORMAL_USER' && (
                <Link
                  to="/stores"
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive('/stores')
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Browse Stores</span>
                </Link>
              )}
            </div>

            {/* Right Profile Controls */}
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <UserCheck className="w-4 h-4 text-indigo-400" />
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-200 truncate max-w-[130px]">{user?.name}</p>
                  <Badge role={role} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
                className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-800/80 rounded-xl transition-colors border border-transparent hover:border-slate-800"
                title="Change Password"
              >
                <KeyRound className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center space-x-1.5 px-3 py-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl text-xs font-bold transition-all"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <UpdatePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </>
  );
};

export default Navbar;
