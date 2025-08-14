
import React from 'react';

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 15"
    width="16"
    height="15"
    className={className}
  >
    <path
      fill="currentColor"
      d="M10.91 3.316l-4.25 4.25-2.094-2.094L3.16 6.878l3.494 3.494 5.656-5.656-1.4-1.402z"
    ></path>
  </svg>
);

export default CheckIcon;
