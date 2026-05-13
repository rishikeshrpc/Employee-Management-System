import React from 'react';

const Spinner = ({ size = 'md', label = 'Loading…' }) => {
  const s = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className={`${s[size] || s.md} animate-spin rounded-full
        border-[3px] border-slate-100 border-t-indigo-600`} />
      {size !== 'sm' && (
        <p className="text-xs text-slate-400 font-medium">{label}</p>
      )}
    </div>
  );
};

export default Spinner;
