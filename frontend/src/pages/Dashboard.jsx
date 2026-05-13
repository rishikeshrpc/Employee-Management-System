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
    <div className="space-y-6 page-enter">
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-700 rounded-2xl p-6 flex items-center justify-between shadow-lg shadow-indigo-500/20 relative overflow-hidden">
        {/* Decorative circles inside the banner — purely cosmetic */}
        <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute right-12 bottom-0 h-20 w-20 rounded-full bg-white/5 translate-y-1/2 pointer-events-none" />

        <div className="relative">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Hello, {user.name} 👋
          </h1>
          <p className="text-indigo-200 mt-1 text-sm">
            {user.role} · {user.dept || 'Corporate'}
          </p>
        </div>

        {hasPermission(user, 'attendance', 'view_own') && (
          <button onClick={markAttendance}
            className="relative bg-white text-indigo-600 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-50 transition-all shadow-md active:scale-95 shrink-0">
            Mark Attendance
          </button>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
      )}

      {!loading && summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <CheckCircle size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Present Days
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-0.5 leading-none tabular-nums">
                {summary.present}
              </h3>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-red-50 text-red-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Users size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Absent Days
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-0.5 leading-none tabular-nums">
                {summary.absent}
              </h3>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Late Days
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-0.5 leading-none tabular-nums">
                {summary.late}
              </h3>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Total Hours
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-0.5 leading-none tabular-nums">
                {summary.total_hours.toFixed(1)}
              </h3>
            </div>
          </div>
        </div>
      )}

      {isManager && (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Manager Actions</h2>
          <div className="flex gap-4">
            <button className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition-all active:scale-95">View Pending Leaves</button>
            <button className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition-all active:scale-95">View Pending Expenses</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
