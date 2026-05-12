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

    // Users list is only needed for assigning dept heads (admin feature).
    // Employees won't have 'view_all' permission, so fail gracefully.
    try {
      const uRes = await axiosInstance.get('/users?limit=100');
      setUsers(uRes.data.data || []);
    } catch (err) {
      // Silently ignore — employee role doesn't have users.view_all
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Departments</h1>
        <button onClick={openCreate} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition">
          <PlusCircle size={18} /> Add Department
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {depts.map(d => (
          <div key={d.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-100 p-2.5 rounded-lg">
                  <Building2 size={20} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{d.name}</h3>
                  <p className="text-xs text-gray-400">
                    Head: {d.head ? `${d.head.first_name} ${d.head.last_name}` : 'Not assigned'}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(d)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded">
                  <Pencil size={14} />
                </button>
                <button onClick={() => deleteDept(d.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            {d.office_latitude && d.office_longitude && (
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                <MapPin size={12} className="text-indigo-400" />
                {parseFloat(d.office_latitude).toFixed(4)}, {parseFloat(d.office_longitude).toFixed(4)}
                <span className="ml-auto bg-gray-100 px-1.5 py-0.5 rounded">±{d.allowed_radius_meters}m</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); }} title={editingDept ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department Name</label>
            <input {...register('name')} placeholder="e.g. Engineering" className={`w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 ${errors.name ? 'border-red-500' : 'border-gray-300'}`} />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Office Latitude</label>
              <input type="number" step="any" {...register('office_latitude')} placeholder="19.0760" className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Office Longitude</label>
              <input type="number" step="any" {...register('office_longitude')} placeholder="72.8777" className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Allowed Radius (meters)</label>
            <input type="number" {...register('allowed_radius_meters')} defaultValue={100} className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50">
              {submitting ? 'Saving...' : (editingDept ? 'Update' : 'Create')}
            </button>
            <button type="button" onClick={() => { setShowModal(false); reset(); }} className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition">
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDepartments;
