import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Calendar, PlusCircle, X } from 'lucide-react';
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

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <Calendar size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">My Leaves</h1>
            <p className="text-sm text-slate-500">Your leave requests</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm shadow-indigo-500/20 active:scale-95"
        >
          <PlusCircle size={16} />
          Apply Leave
        </button>
      </div>

      {balances.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {balances.map(b => {
            const pct = b.total_days > 0 ? Math.round(((b.total_days - b.used_days) / b.total_days) * 100) : 0;
            return (
              <div key={b.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <p className="text-sm font-semibold text-slate-700 mb-2">{b.LeaveType?.name}</p>
                <p className="text-3xl font-bold text-indigo-600 tabular-nums">{b.total_days - b.used_days}</p>
                <p className="text-xs text-slate-400 mb-3 mt-1">of {b.total_days} days remaining</p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {!loading && leaves.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
              <Calendar size={24} />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">No leaves yet</p>
            <p className="text-xs text-slate-400">Apply for a leave to get started.</p>
          </div>
        )}

        {leaves.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Type</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">From</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">To</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Days</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Status</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Applied On</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {leaves.map(l => (
                  <tr key={l.id} className="hover:bg-slate-50/60 transition-colors duration-100">
                    <td className="px-5 py-3.5 text-slate-900 font-medium">{l.LeaveType?.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{l.start_date}</td>
                    <td className="px-5 py-3.5 text-slate-600">{l.end_date}</td>
                    <td className="px-5 py-3.5 text-slate-900 font-medium tabular-nums">{l.total_days}</td>
                    <td className="px-5 py-3.5"><Badge status={l.status} /></td>
                    <td className="px-5 py-3.5 text-slate-400">
                      {l.applied_at ? format(parseISO(l.applied_at), 'dd MMM yyyy') : '-'}
                    </td>
                    <td className="px-5 py-3.5">
                      {l.status === 'pending' && (
                        <button
                          onClick={() => cancelLeave(l.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors inline-flex items-center gap-1"
                        >
                          <X size={14} /> <span className="text-xs font-medium">Cancel</span>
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

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); }} title="Apply for Leave">
        <form onSubmit={handleSubmit(onApply)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Leave Type</label>
            <select
              {...register('leave_type_id')}
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300 ${errors.leave_type_id ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`}
            >
              <option value="">Select leave type</option>
              {leaveTypes.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            {errors.leave_type_id && <p className="text-red-500 text-xs mt-1">{errors.leave_type_id.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
              <input
                type="date"
                {...register('start_date')}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300 ${errors.start_date ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`}
              />
              {errors.start_date && <p className="text-red-500 text-xs mt-1">{errors.start_date.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">End Date</label>
              <input
                type="date"
                {...register('end_date')}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300 ${errors.end_date ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`}
              />
              {errors.end_date && <p className="text-red-500 text-xs mt-1">{errors.end_date.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Reason</label>
            <textarea
              {...register('reason')}
              rows={4}
              placeholder="Please provide a reason for your leave..."
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all resize-none bg-white hover:border-slate-300 ${errors.reason ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`}
            />
            {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason.message}</p>}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition shadow-sm disabled:opacity-50 active:scale-[0.99]"
            >
              {submitting ? 'Applying...' : 'Apply Leave'}
            </button>
            <button
              type="button"
              onClick={() => { setShowModal(false); reset(); }}
              className="w-full border border-slate-200 text-slate-600 py-2.5 rounded-xl font-medium text-sm hover:bg-slate-50 transition active:scale-[0.99]"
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
