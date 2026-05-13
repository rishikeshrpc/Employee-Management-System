import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Building2, PlusCircle, Pencil, Trash2, MapPin } from 'lucide-react';

const deptSchema = z.object({
  name: z.string().min(2, 'Name required'),
  office_latitude: z.string().optional(),
  office_longitude: z.string().optional(),
  allowed_radius_meters: z.string().optional(),
});

const AdminDepartments = () => {
  const [depts, setDepts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(deptSchema) });

  const fetchData = async () => {
    setLoading(true);
    try {
      const dRes = await axiosInstance.get('/departments');
      setDepts(dRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load departments');
    }

    try {
      const uRes = await axiosInstance.get('/users?limit=100');
      setUsers(uRes.data.data || []);
    } catch (err) {
      setUsers([]);
    }

    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => { setEditingDept(null); reset({}); setShowModal(true); };
  const openEdit = (d) => {
    setEditingDept(d);
    reset({
      name: d.name,
      office_latitude: String(d.office_latitude || ''),
      office_longitude: String(d.office_longitude || ''),
      allowed_radius_meters: String(d.allowed_radius_meters || 100),
    });
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editingDept) {
        await axiosInstance.patch(`/departments/${editingDept.id}`, data);
        toast.success('Department updated');
      } else {
        await axiosInstance.post('/departments', data);
        toast.success('Department created');
      }
      setShowModal(false); reset(); fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteDept = async (id) => {
    if (!window.confirm('Delete this department? This may affect employees assigned to it.')) return;
    try {
      await axiosInstance.delete(`/departments/${id}`);
      toast.success('Department deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete department');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <Building2 size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Departments</h1>
            <p className="text-sm text-slate-500">Manage organizational departments</p>
          </div>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm shadow-indigo-500/20 active:scale-95">
          <PlusCircle size={16} /> Add Department
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {depts.map(d => (
          <div key={d.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
                  <Building2 size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{d.name}</h3>
                  <p className="text-xs text-slate-500">
                    Head: {d.head ? `${d.head.first_name} ${d.head.last_name}` : 'Not assigned'}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                  <Pencil size={14} />
                </button>
                <button onClick={() => deleteDept(d.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            {d.office_latitude && d.office_longitude && (
              <div className="flex items-center gap-1 text-xs text-slate-500 mt-2">
                <MapPin size={12} className="text-indigo-400" />
                {parseFloat(d.office_latitude).toFixed(4)}, {parseFloat(d.office_longitude).toFixed(4)}
                <span className="ml-auto bg-slate-100 px-1.5 py-0.5 rounded-md">±{d.allowed_radius_meters}m</span>
              </div>
            )}
          </div>
        ))}
        {depts.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-center bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
              <Building2 size={24} />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">No departments yet</p>
            <p className="text-xs text-slate-400">Add a department to get started.</p>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); }} title={editingDept ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Department Name</label>
            <input {...register('name')} placeholder="e.g. Engineering" className={`w-full px-3.5 py-2.5 border rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300 ${errors.name ? 'border-red-300 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-200'}`} />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Office Latitude</label>
              <input type="number" step="any" {...register('office_latitude')} placeholder="19.0760" className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Office Longitude</label>
              <input type="number" step="any" {...register('office_longitude')} placeholder="72.8777" className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Allowed Radius (meters)</label>
            <input type="number" {...register('allowed_radius_meters')} defaultValue={100} className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm placeholder:text-slate-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all bg-white hover:border-slate-300" />
          </div>
          <div className="flex gap-3 pt-4">
            <button type="submit" disabled={submitting} className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition shadow-sm disabled:opacity-50 active:scale-[0.99]">
              {submitting ? 'Saving...' : (editingDept ? 'Update' : 'Create')}
            </button>
            <button type="button" onClick={() => { setShowModal(false); reset(); }} className="w-full border border-slate-200 text-slate-600 py-2.5 rounded-xl font-medium text-sm hover:bg-slate-50 transition active:scale-[0.99]">
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDepartments;
