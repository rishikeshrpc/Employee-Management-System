import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { hasPermission } from '../utils/permissions';
import axiosInstance from '../api/axiosInstance';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { Users, Clock, CheckCircle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await axiosInstance.get('/attendance/summary');
        setSummary(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const markAttendance = () => {
    navigate('/attendance');
  };

  const isManager = hasPermission(user, 'attendance', 'view_dept') || hasPermission(user, 'attendance', 'view_all');

  const COLORS = ['#4f46e5', '#ef4444', '#f59e0b', '#10b981'];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Hello, {user.name} 👋</h1>
          <p className="text-gray-500 mt-1">{user.role} • {user.dept || 'Corporate'}</p>
        </div>
        {hasPermission(user, 'attendance', 'view_own') && (
          <button onClick={markAttendance} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 shadow-md transition">
            Mark Attendance
          </button>
        )}
      </div>

      {!loading && summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="bg-green-100 p-3 rounded-full text-green-600"><CheckCircle size={24}/></div>
            <div>
              <p className="text-sm text-gray-500">Present Days</p>
              <h3 className="text-2xl font-bold text-gray-800">{summary.present}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="bg-red-100 p-3 rounded-full text-red-600"><Users size={24}/></div>
            <div>
              <p className="text-sm text-gray-500">Absent Days</p>
              <h3 className="text-2xl font-bold text-gray-800">{summary.absent}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="bg-yellow-100 p-3 rounded-full text-yellow-600"><Clock size={24}/></div>
            <div>
              <p className="text-sm text-gray-500">Late Days</p>
              <h3 className="text-2xl font-bold text-gray-800">{summary.late}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="bg-indigo-100 p-3 rounded-full text-indigo-600"><Clock size={24}/></div>
            <div>
              <p className="text-sm text-gray-500">Total Hours</p>
              <h3 className="text-2xl font-bold text-gray-800">{summary.total_hours.toFixed(1)}</h3>
            </div>
          </div>
        </div>
      )}

      {isManager && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Manager Actions</h2>
          <div className="flex gap-4">
            <button className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition">View Pending Leaves</button>
            <button className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition">View Pending Expenses</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
