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
      `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? 'bg-indigo-700 text-white'
          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
      }`
    }
  >
    <Icon size={18} />
    <span>{label}</span>
  </NavLink>
);

const NavGroup = ({ label }) => (
  <p className="px-3 pt-5 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
    {label}
  </p>
);

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user } = useAuth();

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-20 w-64 bg-gray-900 flex flex-col
        transform transition-transform duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold text-white">EMS Portal</span>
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
      <div className="border-t border-gray-800 p-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
