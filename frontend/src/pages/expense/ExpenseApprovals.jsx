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
    <div className="space-y-6 page-enter">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <Clock size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Expense Approvals</h1>
            <p className="text-sm text-slate-500">Manage pending expenses</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {!loading && expenses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
              <CheckCircle size={24} />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">No expenses to review</p>
            <p className="text-xs text-slate-400">All caught up!</p>
          </div>
        )}

        {expenses.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Employee</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Title</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Category</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Amount</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Date</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Status</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Receipt</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {expenses.map(e => (
                  <tr key={e.id} className="hover:bg-slate-50/60 transition-colors duration-100">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-900">{e.User?.first_name} {e.User?.last_name}</div>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-900 max-w-xs truncate">{e.title}</td>
                    <td className="px-5 py-3.5 text-slate-600">{e.ExpenseCategory?.name}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900 tabular-nums">₹{parseFloat(e.amount).toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-slate-600">{e.expense_date}</td>
                    <td className="px-5 py-3.5"><Badge status={e.status} /></td>
                    <td className="px-5 py-3.5">
                      {e.receipt_url ? (
                        <a href={e.receipt_url} target="_blank" rel="noopener noreferrer"
                          className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 text-xs font-semibold bg-indigo-50 px-2.5 py-1.5 rounded-lg w-fit transition-colors">
                          <Eye size={14} /> View
                        </a>
                      ) : <span className="text-slate-400 text-xs font-medium">None</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {e.status === 'pending' && (
                          <>
                            <button
                              onClick={() => approve(e.id)}
                              disabled={actionLoading === e.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition disabled:opacity-50"
                            >
                              <CheckCircle size={14} /> Approve
                            </button>
                            <button
                              onClick={() => setRejectModal({ open: true, expenseId: e.id })}
                              disabled={actionLoading === e.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 transition disabled:opacity-50"
                            >
                              <XCircle size={14} /> Reject
                            </button>
                          </>
                        )}
                        {e.status === 'approved' && canReimburse && (
                          <button
                            onClick={() => reimburse(e.id)}
                            disabled={actionLoading === e.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-50 text-violet-700 hover:bg-violet-100 transition disabled:opacity-50"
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

      <Modal
        isOpen={rejectModal.open}
        onClose={() => { setRejectModal({ open: false, expenseId: null }); setRejectReason(''); }}
        title="Reject Expense"
      >
        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-700 mb-1.5">Please provide a reason for rejecting this expense.</p>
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
              onClick={() => { setRejectModal({ open: false, expenseId: null }); setRejectReason(''); }}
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

export default ExpenseApprovals;
