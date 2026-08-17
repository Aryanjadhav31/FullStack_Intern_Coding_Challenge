import React from 'react';

export const Badge = ({ role, variant }) => {
  const roleStyles = {
    ADMIN: 'bg-red-50 text-red-700 border-red-200',
    STORE_OWNER: 'bg-amber-50 text-amber-700 border-amber-200',
    NORMAL_USER: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  const roleLabels = {
    ADMIN: 'System Admin',
    STORE_OWNER: 'Store Owner',
    NORMAL_USER: 'Customer',
  };

  const currentRole = role || variant;
  const style = roleStyles[currentRole] || 'bg-gray-50 text-gray-700 border-gray-200';
  const label = roleLabels[currentRole] || currentRole;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${style}`}>
      {label}
    </span>
  );
};

export default Badge;
