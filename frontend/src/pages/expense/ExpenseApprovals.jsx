import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Eye, Clock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { hasPermission } from '../../utils/permissions';

const ExpenseApprovals = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState({ open: false, expenseId: null });
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const canReimburse = hasPermission(user, 'expenses', 'reimburse');

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const endpoint = hasPermission(user, 'expenses', 'approve_all') ? '/expenses/all' : '/expenses/pending';
      const res = await axiosInstance.get(endpoint);
      const data = res.data.data || [];
      // For "all" view, show pending+approved (not drafts)
      setExpenses(data.filter(e => e.status !== 'draft'));
    } catch (err) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchExpenses(); }, []);

  const approve = async (id) => {
    if (!window.confirm('Approve this expense?')) return;
    setActionLoading(id);
    try {
      await axiosInstance.patch(`/expenses/${id}/approve`);
      toast.success('Expense approved');
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve');
    } finally {
      setActionLoading(null);
    }
  };

  const reject = async () => {
    if (!rejectReason.trim()) return toast.error('Rejection reason required');
    setActionLoading(rejectModal.expenseId);
    try {
      await axiosInstance.patch(`/expenses/${rejectModal.expenseId}/reject`, { rejection_reason: rejectReason });
      toast.success('Expense rejected');
      setRejectModal({ open: false, expenseId: null });
      setRejectReason('');
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject');
    } finally {
      setActionLoading(null);
    }
  };

  const reimburse = async (id) => {
    if (!window.confirm('Mark as reimbursed?')) return;
    setActionLoading(id);
    try {
      await axiosInstance.patch(`/expenses/${id}/reimburse`);
      toast.success('Expense marked as reimbursed');
      fetchExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Expense Approvals</h1>
        <span className="bg-yellow-100 text-yellow-800 text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1">
          <Clock size={14} /> {expenses.filter(e => e.status === 'pending').length} Pending
        </span>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <CheckCircle size={48} className="mb-4 opacity-30 text-green-400" />
            <p className="font-medium">No expenses to review</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Employee</th>
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Receipt</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {expenses.map(e => (
                  <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium">{e.User?.first_name} {e.User?.last_name}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{e.title}</td>
                    <td className="px-4 py-3 text-gray-500">{e.ExpenseCategory?.name}</td>
                    <td className="px-4 py-3 font-semibold">₹{parseFloat(e.amount).toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-500">{e.expense_date}</td>
                    <td className="px-4 py-3"><Badge status={e.status} /></td>
                    <td className="px-4 py-3">
                      {e.receipt_url ? (
                        <a href={e.receipt_url} target="_blank" rel="noopener noreferrer"
                          className="text-indigo-600 hover:underline flex items-center gap-1 text-xs">
                          <Eye size={12} /> View
                        </a>
                      ) : <span className="text-gray-400 text-xs">None</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 flex-wrap">
                        {e.status === 'pending' && (
                          <>
                            <button
                              onClick={() => approve(e.id)}
                              disabled={actionLoading === e.id}
                              className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium hover:bg-green-200 transition disabled:opacity-50"
                            >
                              <CheckCircle size={12} /> Approve
                            </button>
                            <button
                              onClick={() => setRejectModal({ open: true, expenseId: e.id })}
                              disabled={actionLoading === e.id}
                              className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium hover:bg-red-200 transition disabled:opacity-50"
                            >
                              <XCircle size={12} /> Reject
                            </button>
                          </>
                        )}
                        {e.status === 'approved' && canReimburse && (
                          <button
                            onClick={() => reimburse(e.id)}
                            disabled={actionLoading === e.id}
                            className="flex items-center gap-1 bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-medium hover:bg-purple-200 transition disabled:opacity-50"
                          >
                            Reimburse
                          </button>
                        )}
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
        onClose={() => { setRejectModal({ open: false, expenseId: null }); setRejectReason(''); }}
        title="Reject Expense"
      >
        <div className="space-y-4">
          <p className="text-gray-600">Please provide a reason for rejecting this expense.</p>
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
              onClick={() => { setRejectModal({ open: false, expenseId: null }); setRejectReason(''); }}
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

export default ExpenseApprovals;
