import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AttendancePage from './pages/attendance/AttendancePage';
import MyLeaves from './pages/leave/MyLeaves';
import LeaveApprovals from './pages/leave/LeaveApprovals';
import MyExpenses from './pages/expense/MyExpenses';
import ExpenseApprovals from './pages/expense/ExpenseApprovals';
import AdminUsers from './pages/admin/Users';
import AdminDepartments from './pages/admin/Departments';
import AdminRoles from './pages/admin/Roles';

const AppLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/30 z-10 md:hidden" onClick={toggleSidebar} />
      )}
      <div className="flex-1 flex flex-col min-w-0 md:ml-64">
        <Navbar toggleSidebar={toggleSidebar} />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* All protected pages */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Dashboard />} />

              {/* Attendance */}
              <Route path="/attendance" element={<AttendancePage />} />

              {/* Leave */}
              <Route path="/leaves/my" element={<MyLeaves />} />
              <Route
                path="/leaves/approvals"
                element={
                  <ProtectedRoute module="leaves" action="approve_dept">
                    <LeaveApprovals />
                  </ProtectedRoute>
                }
              />

              {/* Expenses */}
              <Route path="/expenses/my" element={<MyExpenses />} />
              <Route
                path="/expenses/approvals"
                element={
                  <ProtectedRoute module="expenses" action="approve_dept">
                    <ExpenseApprovals />
                  </ProtectedRoute>
                }
              />

              {/* Admin */}
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute module="users" action="view_all">
                    <AdminUsers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/departments"
                element={
                  <ProtectedRoute module="departments" action="view">
                    <AdminDepartments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/roles"
                element={
                  <ProtectedRoute module="roles" action="view">
                    <AdminRoles />
                  </ProtectedRoute>
                }
              />
            </Route>
          </Route>

          <Route
            path="/unauthorized"
            element={
              <div className="flex h-screen items-center justify-center flex-col gap-2">
                <h1 className="text-4xl font-bold text-red-500">403</h1>
                <p className="text-gray-600">You don't have permission to access this page.</p>
              </div>
            }
          />
          <Route
            path="*"
            element={
              <div className="flex h-screen items-center justify-center flex-col gap-2">
                <h1 className="text-4xl font-bold text-gray-400">404</h1>
                <p className="text-gray-500">Page not found.</p>
              </div>
            }
          />
        </Routes>
      </Router>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
    </AuthProvider>
  );
};

export default App;
