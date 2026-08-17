import React from 'react';

export const StatCard = ({ title, value, icon: Icon, subtitle }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">
            {value !== undefined && value !== null ? value : '-'}
          </h3>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="p-2.5 rounded-md bg-gray-50 border border-gray-200 text-gray-600">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
