import React from 'react';

const STATUS_STYLES = {
  present:    'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15',
  absent:     'bg-red-50 text-red-700 ring-1 ring-red-600/15',
  late:       'bg-amber-50 text-amber-700 ring-1 ring-amber-600/15',
  half_day:   'bg-orange-50 text-orange-700 ring-1 ring-orange-600/15',
  on_leave:   'bg-blue-50 text-blue-700 ring-1 ring-blue-600/15',
  pending:    'bg-amber-50 text-amber-700 ring-1 ring-amber-600/15',
  approved:   'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15',
  rejected:   'bg-red-50 text-red-700 ring-1 ring-red-600/15',
  cancelled:  'bg-slate-100 text-slate-500 ring-1 ring-slate-300/50',
  draft:      'bg-slate-100 text-slate-500 ring-1 ring-slate-300/50',
  reimbursed: 'bg-violet-50 text-violet-700 ring-1 ring-violet-600/15',
};

const Badge = ({ status }) => {
  const label = status?.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) || status;
  const cls = STATUS_STYLES[status] || 'bg-gray-100 text-gray-600 ring-1 ring-slate-300/50';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70 shrink-0" />
      {label}
    </span>
  );
};

export default Badge;
