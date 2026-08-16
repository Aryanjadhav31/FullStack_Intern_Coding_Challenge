import React from 'react';

export const Badge = ({ role, variant }) => {
  const roleStyles = {
    ADMIN: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    STORE_OWNER: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    NORMAL_USER: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  };

  const roleLabels = {
    ADMIN: 'System Admin',
    STORE_OWNER: 'Store Owner',
    NORMAL_USER: 'Customer',
  };

  const currentRole = role || variant;
  const style = roleStyles[currentRole] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  const label = roleLabels[currentRole] || currentRole;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}>
      {label}
    </span>
  );
};

export default Badge;
