import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Menu, LogOut } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white shadow-sm h-16 flex items-center justify-between px-4 sticky top-0 z-10 md:pl-64 w-full">
      <div className="flex items-center">
        <button className="md:hidden mr-4 text-gray-600 hover:text-gray-900" onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
        <h2 className="text-lg font-semibold text-gray-800 hidden md:block">Welcome, {user?.name}</h2>
      </div>
      
      <div className="flex items-center space-x-4">
        <div className="text-sm text-right hidden sm:block">
          <p className="font-medium text-gray-900">{user?.name}</p>
          <p className="text-xs text-gray-500">{user?.role} {user?.dept ? `• ${user?.dept}` : ''}</p>
        </div>
        <button 
          onClick={logout}
          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
