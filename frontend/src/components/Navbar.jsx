import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const roleHome = {
  ADMIN: '/admin/dashboard',
  NORMAL_USER: '/stores',
  STORE_OWNER: '/owner/dashboard',
};

const roleLabel = {
  ADMIN: 'Administrator',
  NORMAL_USER: 'User',
  STORE_OWNER: 'Store Owner',
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
        <Link
          to={user ? roleHome[user.role] : '/login'}
          className="flex items-center gap-2 font-semibold text-brand-700 text-lg"
        >
          <Store className="w-6 h-6" />
          Store Ratings
        </Link>

        {user && (
          <div className="flex items-center gap-4">
            <span className="hidden sm:flex items-center gap-1.5 text-sm text-gray-600">
              <User className="w-4 h-4" />
              {user.name} · <span className="font-medium">{roleLabel[user.role]}</span>
            </span>
            {user.role !== 'ADMIN' && (
              <Link to="/update-password" className="text-sm text-brand-600 hover:underline">
                Change password
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md bg-gray-100 hover:bg-gray-200 transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
