
import React from 'react';

const DoubleCheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 16 15"
    width="16"
    height="15"
    className={className}
  >
    <path
      fill="currentColor"
      d="M15.01 3.316l-1.4-1.402-5.6 5.6-1.4-1.4-1.4 1.402 2.8 2.802z"
    ></path>
    <path
      fill="currentColor"
      d="M10.41 3.316l-1.4-1.402-5.6 5.6-1.4-1.4-1.4 1.402 2.8 2.802z"
    ></path>
  </svg>
);

export default DoubleCheckIcon;
