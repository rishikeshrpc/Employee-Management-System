import React from 'react';

const StatsCard = ({ icon: Icon, label, value, color = 'indigo', sub }) => {
  const colorMap = {
    indigo: 'bg-indigo-100 text-indigo-600',
    green:  'bg-green-100 text-green-600',
    red:    'bg-red-100 text-red-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    purple: 'bg-purple-100 text-purple-600',
    blue:   'bg-blue-100 text-blue-600',
  };
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
      {Icon && (
        <div className={`p-3 rounded-full ${colorMap[color] || colorMap.indigo}`}>
          <Icon size={24} />
        </div>
      )}
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
};

export default StatsCard;
