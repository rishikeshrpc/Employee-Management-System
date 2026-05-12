import React from 'react';

const STATUS_STYLES = {
  // Attendance
  present:   'bg-green-100 text-green-800',
  absent:    'bg-red-100 text-red-800',
  late:      'bg-yellow-100 text-yellow-800',
  half_day:  'bg-orange-100 text-orange-800',
  on_leave:  'bg-blue-100 text-blue-800',
  // Leaves / Expenses
  pending:   'bg-yellow-100 text-yellow-800',
  approved:  'bg-green-100 text-green-800',
  rejected:  'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-600',
  draft:     'bg-gray-100 text-gray-600',
  reimbursed:'bg-purple-100 text-purple-800',
};

const Badge = ({ status }) => {
  const label = status?.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) || status;
  const cls = STATUS_STYLES[status] || 'bg-gray-100 text-gray-600';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
};

export default Badge;
