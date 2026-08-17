import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Store,
  Users,
  LayoutDashboard,
  LogOut,
  KeyRound,
  ShoppingBag,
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
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Platform Name */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white">
                <Store className="w-4 h-4" />
              </div>
              <Link to="/" className="text-base font-bold text-gray-900 tracking-tight">
                Store Rating Platform
              </Link>
            </div>

            {/* Navigation Links based on role */}
            <div className="hidden md:flex items-center space-x-1">
              {role === 'ADMIN' && (
                <>
                  <Link
                    to="/admin"
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      isActive('/admin')
                        ? 'bg-gray-100 text-indigo-600 font-semibold'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    to="/admin/users"
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      isActive('/admin/users')
                        ? 'bg-gray-100 text-indigo-600 font-semibold'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Users</span>
                  </Link>
                  <Link
                    to="/admin/stores"
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      isActive('/admin/stores')
                        ? 'bg-gray-100 text-indigo-600 font-semibold'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Stores</span>
                  </Link>
                </>
              )}

              {role === 'STORE_OWNER' && (
                <Link
                  to="/owner"
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive('/owner')
                      ? 'bg-gray-100 text-indigo-600 font-semibold'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </Link>
              )}

              {role === 'NORMAL_USER' && (
                <Link
                  to="/stores"
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive('/stores')
                      ? 'bg-gray-100 text-indigo-600 font-semibold'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Stores</span>
                </Link>
              )}
            </div>

            {/* Right Profile Controls */}
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex items-center space-x-2 px-2.5 py-1 rounded-md bg-gray-50 border border-gray-200">
                <span className="text-xs font-medium text-gray-700 max-w-[150px] truncate">{user?.name}</span>
                <Badge role={role} />
              </div>

              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                title="Change Password"
              >
                <KeyRound className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center space-x-1 px-3 py-1.5 bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-md text-xs font-medium transition-colors"
                title="Log Out"
              >
                <LogOut className="w-3.5 h-3.5 text-gray-500" />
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
