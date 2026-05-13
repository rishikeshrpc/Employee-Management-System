import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Badge from '../../components/ui/Badge';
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
    <div className="space-y-6 page-enter">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <DollarSign size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">My Expenses</h1>
            <p className="text-sm text-slate-500">Your submitted expenses</p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm shadow-indigo-500/20 active:scale-95"
        >
          <PlusCircle size={16} /> Submit Expense
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Pending Amount</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5 leading-tight tabular-nums">₹{(summary.pending || 0).toLocaleString()}</h3>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Approved Amount</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5 leading-tight tabular-nums">₹{(summary.approved || 0).toLocaleString()}</h3>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Reimbursed Amount</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5 leading-tight tabular-nums">₹{(summary.reimbursed || 0).toLocaleString()}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {!loading && expenses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
              <Receipt size={24} />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">No expenses yet</p>
            <p className="text-xs text-slate-400">Submit an expense to get started.</p>
          </div>
        )}

        {expenses.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Title</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Category</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Amount</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Date</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Status</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {expenses.map(e => (
                  <tr key={e.id} className="hover:bg-slate-50/60 transition-colors duration-100">
                    <td className="px-5 py-3.5 text-slate-900 font-medium">{e.title}</td>
                    <td className="px-5 py-3.5 text-slate-600">{e.ExpenseCategory?.name}</td>
                    <td className="px-5 py-3.5 text-slate-900 font-semibold tabular-nums">₹{parseFloat(e.amount).toLocaleString()}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); setReceiptFile(null); }} title="Submit Expense">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
            <select
              {...register('category_id')}
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300 ${errors.category_id ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`}
            >
              <option value="">Select category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name} (max ₹{c.max_amount.toLocaleString()})</option>
              ))}
            </select>
            {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
            <input
              {...register('title')}
              placeholder="e.g. Taxi to client office"
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300 ${errors.title ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`}
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                {...register('amount')}
                placeholder="0.00"
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300 ${errors.amount ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`}
              />
              {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Expense Date</label>
              <input
                type="date"
                {...register('expense_date')}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300 ${errors.expense_date ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`}
              />
              {errors.expense_date && <p className="text-red-500 text-xs mt-1">{errors.expense_date.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description (optional)</label>
            <textarea
              {...register('description')}
              rows={3}
              placeholder="Additional details..."
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all resize-none bg-white hover:border-slate-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Receipt (image/PDF)</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={e => setReceiptFile(e.target.files[0])}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-all bg-white hover:border-slate-300"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition shadow-sm disabled:opacity-50 active:scale-[0.99]"
            >
              {submitting ? 'Submitting...' : 'Submit Expense'}
            </button>
            <button
              type="button"
              onClick={() => { setShowModal(false); reset(); setReceiptFile(null); }}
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

export default MyExpenses;
