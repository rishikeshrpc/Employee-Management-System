import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Badge from '../../components/ui/Badge';
import StatsCard from '../../components/ui/StatsCard';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Calendar, Clock, PlusCircle, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const applySchema = z.object({
  leave_type_id: z.string().min(1, 'Please select a leave type'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
});

const MyLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [balances, setBalances] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(applySchema)
  });

  const fetchData = async () => {
    try {
      const [leavesRes, balancesRes, typesRes] = await Promise.all([
        axiosInstance.get('/leaves/my'),
        axiosInstance.get('/leaves/balance'),
        axiosInstance.get('/leaves/types'),
      ]);
      setLeaves(leavesRes.data.data || []);
      setBalances(balancesRes.data.data || []);
      setLeaveTypes(typesRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load leave data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const onApply = async (data) => {
    setSubmitting(true);
    try {
      await axiosInstance.post('/leaves/apply', data);
      toast.success('Leave applied successfully');
      setShowModal(false);
      reset();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply leave');
    } finally {
      setSubmitting(false);
    }
  };

  const cancelLeave = async (id) => {
    if (!window.confirm('Cancel this leave request?')) return;
    try {
      await axiosInstance.delete(`/leaves/${id}`);
      toast.success('Leave cancelled');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel leave');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <Spinner size="lg" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">My Leaves</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
        >
          <PlusCircle size={18} />
          Apply Leave
        </button>
      </div>

      {/* Balance Cards */}
      {balances.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {balances.map(b => {
            const pct = b.total_days > 0 ? Math.round(((b.total_days - b.used_days) / b.total_days) * 100) : 0;
            return (
              <div key={b.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <p className="text-sm font-medium text-gray-700 mb-2">{b.LeaveType?.name}</p>
                <p className="text-2xl font-bold text-indigo-600">{b.total_days - b.used_days}</p>
                <p className="text-xs text-gray-400 mb-2">of {b.total_days} days remaining</p>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Leaves Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-700">Leave History</h2>
        </div>
        {leaves.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Calendar size={48} className="mb-4 opacity-30" />
            <p className="font-medium">No leaves found</p>
            <p className="text-sm">Apply for a leave to get started</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">From</th>
                  <th className="px-4 py-3 text-left">To</th>
                  <th className="px-4 py-3 text-left">Days</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Applied On</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leaves.map(l => (
                  <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium">{l.LeaveType?.name}</td>
                    <td className="px-4 py-3">{l.start_date}</td>
                    <td className="px-4 py-3">{l.end_date}</td>
                    <td className="px-4 py-3">{l.total_days}</td>
                    <td className="px-4 py-3"><Badge status={l.status} /></td>
                    <td className="px-4 py-3 text-gray-400">
                      {l.applied_at ? format(parseISO(l.applied_at), 'dd MMM yyyy') : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {l.status === 'pending' && (
                        <button
                          onClick={() => cancelLeave(l.id)}
                          className="text-red-500 hover:text-red-700 flex items-center gap-1"
                        >
                          <X size={14} /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Apply Leave Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); }} title="Apply for Leave">
        <form onSubmit={handleSubmit(onApply)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
            <select
              {...register('leave_type_id')}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${errors.leave_type_id ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Select leave type</option>
              {leaveTypes.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            {errors.leave_type_id && <p className="text-red-500 text-sm mt-1">{errors.leave_type_id.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                {...register('start_date')}
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${errors.start_date ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.start_date && <p className="text-red-500 text-sm mt-1">{errors.start_date.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                {...register('end_date')}
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${errors.end_date ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.end_date && <p className="text-red-500 text-sm mt-1">{errors.end_date.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
            <textarea
              {...register('reason')}
              rows={4}
              placeholder="Please provide a reason for your leave..."
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none ${errors.reason ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.reason && <p className="text-red-500 text-sm mt-1">{errors.reason.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting ? 'Applying...' : 'Apply Leave'}
            </button>
            <button
              type="button"
              onClick={() => { setShowModal(false); reset(); }}
              className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyLeaves;
