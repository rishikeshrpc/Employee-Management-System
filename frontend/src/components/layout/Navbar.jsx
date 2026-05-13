import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Menu, LogOut } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 h-16 flex items-center justify-between px-4 sticky top-0 z-10 w-full md:pl-64">
      <div className="flex items-center">
        <button className="md:hidden mr-4 text-gray-600 hover:text-gray-900" onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
        <h2 className="text-base font-semibold text-slate-800 tracking-tight hidden md:block">Welcome, {user?.name}</h2>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200">
          <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-[10px] font-bold shrink-0">
            {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800 leading-tight">
              {user?.name}
            </p>
            <p className="text-[10px] text-slate-400 leading-tight">
              {user?.role}{user?.dept ? ` · ${user.dept}` : ''}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all duration-150"
          title="Logout"
        >
          <LogOut size={15} />
          <span className="hidden sm:inline text-xs font-semibold">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
