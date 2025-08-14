import React from 'react';

const PaletteIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M12 9a9 9 0 1 0 9 9"></path>
    <path d="M12 15a9 9 0 1 1-9-9"></path>
    <path d="M15 12a9 9 0 1 0-9-9"></path>
    <path d="M9 12a9 9 0 1 1 9-9"></path>
  </svg>
);

export default PaletteIcon;
