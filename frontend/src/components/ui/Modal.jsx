import React from 'react';

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center
      pt-16 pb-4 px-4 overflow-y-auto">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose} />
      <div
        className={`relative bg-white rounded-2xl shadow-2xl w-full
          ${maxWidth} ring-1 ring-slate-900/5`}
        style={{ animation: 'modalIn 0.2s cubic-bezier(0.34,1.4,0.64,1) both' }}
      >
        {/* Sticky header */}
        <div className="flex items-center justify-between px-6 py-4
          border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl
          backdrop-blur-sm z-10">
          <h2 className="text-base font-semibold text-slate-900 tracking-tight">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="h-7 w-7 flex items-center justify-center rounded-lg
              text-slate-400 hover:text-slate-700 hover:bg-slate-100
              transition-colors text-lg leading-none font-light"
          >
            ×
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
