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
import { DollarSign, PlusCircle, Receipt, Eye } from 'lucide-react';
import { format } from 'date-fns';

const expenseSchema = z.object({
  category_id: z.string().min(1, 'Category is required'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  amount: z.string().min(1, 'Amount is required'),
  expense_date: z.string().min(1, 'Date is required'),
});

const MyExpenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState({ pending: 0, approved: 0, reimbursed: 0 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receiptFile, setReceiptFile] = useState(null);
  const [previewExpense, setPreviewExpense] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(expenseSchema)
  });

  const fetchData = async () => {
    try {
      const [expRes, catRes, sumRes] = await Promise.allSettled([
        axiosInstance.get('/expenses/my'),
        axiosInstance.get('/expenses/categories'),
        axiosInstance.get('/expenses/summary'),
      ]);
      if (expRes.status === 'fulfilled') setExpenses(expRes.value.data.data || []);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.data.data || []);
      if (sumRes.status === 'fulfilled') setSummary(sumRes.value.data.data || { pending: 0, approved: 0, reimbursed: 0 });
    } catch (err) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => formData.append(k, v));
      formData.append('submit_now', 'true');
      if (receiptFile) formData.append('receipt', receiptFile);

      await axiosInstance.post('/expenses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Expense submitted');
      setShowModal(false);
      reset();
      setReceiptFile(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit expense');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">My Expenses</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
        >
          <PlusCircle size={18} /> Submit Expense
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard icon={DollarSign} label="Pending Amount" value={`₹${(summary.pending || 0).toLocaleString()}`} color="yellow" />
        <StatsCard icon={DollarSign} label="Approved Amount" value={`₹${(summary.approved || 0).toLocaleString()}`} color="green" />
        <StatsCard icon={DollarSign} label="Reimbursed Amount" value={`₹${(summary.reimbursed || 0).toLocaleString()}`} color="purple" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-700">Expense History</h2>
        </div>
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Receipt size={48} className="mb-4 opacity-30" />
            <p className="font-medium">No expenses yet</p>
            <p className="text-sm">Submit your first expense to get started</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {expenses.map(e => (
                  <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{e.title}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Submit Expense Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); setReceiptFile(null); }} title="Submit Expense">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              {...register('category_id')}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${errors.category_id ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Select category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name} (max ₹{c.max_amount.toLocaleString()})</option>
              ))}
            </select>
            {errors.category_id && <p className="text-red-500 text-sm mt-1">{errors.category_id.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              {...register('title')}
              placeholder="e.g. Taxi to client office"
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${errors.title ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                {...register('amount')}
                placeholder="0.00"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${errors.amount ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expense Date</label>
              <input
                type="date"
                {...register('expense_date')}
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${errors.expense_date ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.expense_date && <p className="text-red-500 text-sm mt-1">{errors.expense_date.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
            <textarea
              {...register('description')}
              rows={3}
              placeholder="Additional details..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Receipt (image/PDF)</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={e => setReceiptFile(e.target.files[0])}
              className="w-full p-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Expense'}
            </button>
            <button
              type="button"
              onClick={() => { setShowModal(false); reset(); setReceiptFile(null); }}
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

export default MyExpenses;
