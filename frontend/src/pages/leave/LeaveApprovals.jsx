import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const LeaveApprovals = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState({ open: false, leaveId: null });
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/leaves/pending');
      setLeaves(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load pending leaves');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPending(); }, []);

  const approve = async (id) => {
    if (!window.confirm('Approve this leave?')) return;
    setActionLoading(id);
    try {
      await axiosInstance.patch(`/leaves/${id}/approve`);
      toast.success('Leave approved');
      fetchPending();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve');
    } finally {
      setActionLoading(null);
    }
  };

  const reject = async () => {
    if (!rejectReason.trim()) return toast.error('Rejection reason is required');
    setActionLoading(rejectModal.leaveId);
    try {
      await axiosInstance.patch(`/leaves/${rejectModal.leaveId}/reject`, { rejection_reason: rejectReason });
      toast.success('Leave rejected');
      setRejectModal({ open: false, leaveId: null });
      setRejectReason('');
      fetchPending();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <CheckCircle size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Leave Approvals</h1>
            <p className="text-sm text-slate-500">Manage pending leaves</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {!loading && leaves.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
              <CheckCircle size={24} />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">No leave requests yet</p>
            <p className="text-xs text-slate-400">All caught up!</p>
          </div>
        )}

        {leaves.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Employee</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Type</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">From</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">To</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Days</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Reason</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Applied</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {leaves.map(l => (
                  <tr key={l.id} className="hover:bg-slate-50/60 transition-colors duration-100">
                    <td className="px-5 py-3.5 text-slate-700">
                      <div className="font-medium text-slate-900">
                        {l.User?.first_name} {l.User?.last_name}
                      </div>
                      <div className="text-xs text-slate-500">{l.User?.employee_id}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-900 font-medium">{l.LeaveType?.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{l.start_date}</td>
                    <td className="px-5 py-3.5 text-slate-600">{l.end_date}</td>
                    <td className="px-5 py-3.5 text-slate-900 font-medium tabular-nums">{l.total_days}</td>
                    <td className="px-5 py-3.5 text-slate-600 max-w-xs truncate">{l.reason}</td>
                    <td className="px-5 py-3.5 text-slate-400">
                      {l.applied_at ? format(parseISO(l.applied_at), 'dd MMM yyyy') : '-'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => approve(l.id)}
                          disabled={actionLoading === l.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition disabled:opacity-50"
                        >
                          <CheckCircle size={14} /> Approve
                        </button>
                        <button
                          onClick={() => setRejectModal({ open: true, leaveId: l.id })}
                          disabled={actionLoading === l.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 transition disabled:opacity-50"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={rejectModal.open}
        onClose={() => { setRejectModal({ open: false, leaveId: null }); setRejectReason(''); }}
        title="Reject Leave Request"
      >
        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-700 mb-1.5">Please provide a reason for rejecting this leave request.</p>
          <textarea
            rows={4}
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            placeholder="Reason for rejection..."
            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all resize-none bg-white hover:border-slate-300"
          />
          <div className="flex gap-3 pt-4">
            <button
              onClick={reject}
              disabled={!!actionLoading}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition shadow-sm disabled:opacity-50 active:scale-[0.99]"
            >
              {actionLoading ? 'Rejecting...' : 'Confirm Reject'}
            </button>
            <button
              onClick={() => { setRejectModal({ open: false, leaveId: null }); setRejectReason(''); }}
              className="w-full border border-slate-200 text-slate-600 py-2.5 rounded-xl font-medium text-sm hover:bg-slate-50 transition active:scale-[0.99]"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default LeaveApprovals;
