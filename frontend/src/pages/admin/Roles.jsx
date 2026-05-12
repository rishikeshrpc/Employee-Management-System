import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import { ShieldCheck, PlusCircle, Pencil, Trash2 } from 'lucide-react';

const ALL_MODULES = ['users', 'attendance', 'leaves', 'expenses', 'departments', 'roles', 'reports'];
const MODULE_ACTIONS = {
  users:       ['view_own', 'view_dept', 'view_all', 'create', 'edit', 'delete'],
  attendance:  ['view_own', 'view_dept', 'view_all', 'manage'],
  leaves:      ['apply', 'approve_dept', 'approve_all', 'manage_types'],
  expenses:    ['submit', 'approve_dept', 'approve_all', 'reimburse'],
  departments: ['view', 'create', 'edit', 'delete'],
  roles:       ['view', 'create', 'edit', 'delete'],
  reports:     ['own', 'dept', 'all'],
};

const AdminRoles = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleName, setRoleName] = useState('');
  const [permissions, setPermissions] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/roles');
      setRoles(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRoles(); }, []);

  const openCreate = () => {
    setEditingRole(null);
    setRoleName('');
    setPermissions({});
    setShowModal(true);
  };

  const openEdit = (role) => {
    setEditingRole(role);
    setRoleName(role.name);
    setPermissions(role.permissions || {});
    setShowModal(true);
  };

  const togglePermission = (module, action) => {
    setPermissions(prev => {
      const current = prev[module] || [];
      const updated = current.includes(action)
        ? current.filter(a => a !== action)
        : [...current, action];
      return { ...prev, [module]: updated };
    });
  };

  const onSave = async () => {
    if (!roleName.trim()) return toast.error('Role name is required');
    setSubmitting(true);
    try {
      if (editingRole) {
        await axiosInstance.patch(`/roles/${editingRole.id}`, { name: roleName, permissions });
        toast.success('Role updated');
      } else {
        await axiosInstance.post('/roles', { name: roleName, permissions });
        toast.success('Role created');
      }
      setShowModal(false);
      fetchRoles();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteRole = async (id) => {
    if (!window.confirm('Delete this role?')) return;
    try {
      await axiosInstance.delete(`/roles/${id}`);
      toast.success('Role deleted');
      fetchRoles();
    } catch (err) {
      toast.error('Cannot delete role');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Role Management</h1>
        <button onClick={openCreate} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition">
          <PlusCircle size={18} /> Add Role
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map(role => (
          <div key={role.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-violet-100 p-2.5 rounded-lg">
                  <ShieldCheck size={20} className="text-violet-600" />
                </div>
                <h3 className="font-semibold text-gray-900 text-lg">{role.name}</h3>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(role)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded"><Pencil size={14} /></button>
                <button onClick={() => deleteRole(role.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
              </div>
            </div>
            <div className="space-y-1">
              {ALL_MODULES.map(mod => {
                const perms = role.permissions?.[mod] || [];
                if (!perms.length) return null;
                return (
                  <div key={mod} className="flex items-start gap-2 text-xs">
                    <span className="font-medium text-gray-600 capitalize w-24 shrink-0">{mod}:</span>
                    <div className="flex flex-wrap gap-1">
                      {perms.map(p => (
                        <span key={p} className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded text-xs">{p}</span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingRole ? 'Edit Role' : 'Create Role'} maxWidth="max-w-2xl">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
            <input
              value={roleName}
              onChange={e => setRoleName(e.target.value)}
              placeholder="e.g. Finance Manager"
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">Permissions Matrix</p>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-gray-600">Module</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ALL_MODULES.map(mod => (
                    <tr key={mod} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-medium text-gray-700 capitalize align-top">{mod}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-2">
                          {MODULE_ACTIONS[mod].map(action => {
                            const checked = (permissions[mod] || []).includes(action);
                            return (
                              <label key={action} className="flex items-center gap-1 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePermission(mod, action)}
                                  className="h-3.5 w-3.5 rounded text-indigo-600"
                                />
                                <span className={`${checked ? 'text-indigo-700 font-medium' : 'text-gray-500'}`}>{action}</span>
                              </label>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={onSave} disabled={submitting} className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50">
              {submitting ? 'Saving...' : (editingRole ? 'Update Role' : 'Create Role')}
            </button>
            <button onClick={() => setShowModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminRoles;
