import React from 'react';

export const Logo = ({ size = 'sm', className = '' }) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  const dimensionClass = sizeMap[size] || sizeMap.sm;

  return (
    <div className={`inline-flex items-center justify-center shrink-0 ${dimensionClass} ${className}`}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <path
          d="M4 12L7 4H25L28 12"
          stroke="#4F46E5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4 12C4 13.6569 5.34315 15 7 15C8.65685 15 10 13.6569 10 12C10 13.6569 11.3431 15 13 15C14.6569 15 16 13.6569 16 12C16 13.6569 17.3431 15 19 15C20.6569 15 22 13.6569 22 12C22 13.6569 23.3431 15 25 15C26.6569 15 28 13.6569 28 12"
          stroke="#4F46E5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 15V27C5 27.5523 5.44772 28 6 28H26C26.5523 28 27 27.5523 27 27V15"
          stroke="#4F46E5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 28V19C12 18.4477 12.4477 18 13 18H19C19.5523 18 20 18.4477 20 19V28"
          stroke="#4F46E5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export default Logo;
