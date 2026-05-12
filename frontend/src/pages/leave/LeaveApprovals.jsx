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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Leave Approvals</h1>
        <span className="bg-yellow-100 text-yellow-800 text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1">
          <Clock size={14} /> {leaves.length} Pending
        </span>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {leaves.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <CheckCircle size={48} className="mb-4 opacity-30 text-green-400" />
            <p className="font-medium">No pending leave requests</p>
            <p className="text-sm">All leaves have been actioned</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Employee</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">From</th>
                  <th className="px-4 py-3 text-left">To</th>
                  <th className="px-4 py-3 text-left">Days</th>
                  <th className="px-4 py-3 text-left">Reason</th>
                  <th className="px-4 py-3 text-left">Applied</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leaves.map(l => (
                  <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">
                        {l.User?.first_name} {l.User?.last_name}
                      </div>
                      <div className="text-xs text-gray-400">{l.User?.employee_id}</div>
                    </td>
                    <td className="px-4 py-3">{l.LeaveType?.name}</td>
                    <td className="px-4 py-3">{l.start_date}</td>
                    <td className="px-4 py-3">{l.end_date}</td>
                    <td className="px-4 py-3 font-medium">{l.total_days}</td>
                    <td className="px-4 py-3 max-w-xs truncate text-gray-500">{l.reason}</td>
                    <td className="px-4 py-3 text-gray-400">
                      {l.applied_at ? format(parseISO(l.applied_at), 'dd MMM yyyy') : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => approve(l.id)}
                          disabled={actionLoading === l.id}
                          className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-200 transition disabled:opacity-50"
                        >
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button
                          onClick={() => setRejectModal({ open: true, leaveId: l.id })}
                          disabled={actionLoading === l.id}
                          className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-200 transition disabled:opacity-50"
                        >
                          <XCircle size={12} /> Reject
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

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModal.open}
        onClose={() => { setRejectModal({ open: false, leaveId: null }); setRejectReason(''); }}
        title="Reject Leave Request"
      >
        <div className="space-y-4">
          <p className="text-gray-600">Please provide a reason for rejecting this leave request.</p>
          <textarea
            rows={4}
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            placeholder="Reason for rejection..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none resize-none"
          />
          <div className="flex gap-3">
            <button
              onClick={reject}
              disabled={!!actionLoading}
              className="flex-1 bg-red-600 text-white py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50"
            >
              {actionLoading ? 'Rejecting...' : 'Confirm Reject'}
            </button>
            <button
              onClick={() => { setRejectModal({ open: false, leaveId: null }); setRejectReason(''); }}
              className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition"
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
