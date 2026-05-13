import React from 'react';

const StatsCard = ({ icon: Icon, label, value, color = 'indigo', sub }) => {
  const colorMap = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green:  'bg-emerald-50 text-emerald-600',
    red:    'bg-red-50 text-red-500',
    yellow: 'bg-amber-50 text-amber-500',
    purple: 'bg-purple-50 text-purple-600',
    blue:   'bg-blue-50 text-blue-600',
  };
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex items-center gap-4">
      {Icon && (
        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200 ${colorMap[color] || colorMap.indigo}`}>
          <Icon size={24} />
        </div>
      )}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-0.5 leading-tight tabular-nums">{value}</h3>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
};

export default StatsCard;
