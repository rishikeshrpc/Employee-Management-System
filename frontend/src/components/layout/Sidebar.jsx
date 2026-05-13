import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { hasPermission } from '../../utils/permissions';
import {
  LayoutDashboard, CheckSquare, Calendar, DollarSign,
  Users, Building2, ShieldCheck, CheckCircle, X
} from 'lucide-react';

const NavItem = ({ to, icon: Icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center space-x-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-100 ${
        isActive
          ? 'bg-indigo-600/90 text-white shadow-sm shadow-indigo-500/20 border-l-2 border-indigo-400 pl-[10px]'
          : 'text-slate-400 hover:bg-white/5 hover:text-slate-100 pl-3'
      }`
    }
  >
    <Icon size={18} />
    <span>{label}</span>
  </NavLink>
);

const NavGroup = ({ label }) => (
  <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-3 pt-6 pb-1.5">
    {label}
  </p>
);

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user } = useAuth();

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-20 w-64 bg-gray-950 flex flex-col
        border-r border-white/[0.04] transform transition-transform duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-500/30">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <span className="text-[15px] font-semibold text-white tracking-tight">EMS Portal</span>
        </div>
        <button className="md:hidden text-gray-400 hover:text-white p-1" onClick={toggleSidebar}>
          <X size={20} />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />

        {/* Attendance */}
        {hasPermission(user, 'attendance', 'view_own') && (
          <>
            <NavGroup label="Attendance" />
            <NavItem to="/attendance" icon={CheckSquare} label="Mark Attendance" />
          </>
        )}

        {/* Leaves */}
        {hasPermission(user, 'leaves', 'apply') && (
          <>
            <NavGroup label="Leave" />
            <NavItem to="/leaves/my" icon={Calendar} label="My Leaves" />
            {hasPermission(user, 'leaves', 'approve_dept') && (
              <NavItem to="/leaves/approvals" icon={CheckCircle} label="Leave Approvals" />
            )}
          </>
        )}

        {/* Expenses */}
        {hasPermission(user, 'expenses', 'submit') && (
          <>
            <NavGroup label="Expenses" />
            <NavItem to="/expenses/my" icon={DollarSign} label="My Expenses" />
            {hasPermission(user, 'expenses', 'approve_dept') && (
              <NavItem to="/expenses/approvals" icon={CheckCircle} label="Expense Approvals" />
            )}
          </>
        )}

        {/* Admin */}
        {(hasPermission(user, 'users', 'view_all') ||
          hasPermission(user, 'departments', 'view') ||
          hasPermission(user, 'roles', 'view')) && (
          <>
            <NavGroup label="Admin" />
            {hasPermission(user, 'users', 'view_all') && (
              <NavItem to="/admin/users" icon={Users} label="Users" />
            )}
            {hasPermission(user, 'departments', 'view') && (
              <NavItem to="/admin/departments" icon={Building2} label="Departments" />
            )}
            {hasPermission(user, 'roles', 'view') && (
              <NavItem to="/admin/roles" icon={ShieldCheck} label="Roles" />
            )}
          </>
        )}
      </nav>

      {/* User info at bottom */}
      <div className="border-t border-white/[0.06] p-4 shrink-0 bg-white/[0.015]">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate leading-tight">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate mt-0.5">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
