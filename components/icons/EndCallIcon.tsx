import React from 'react';

const EndCallIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" className={className} fill="currentColor">
    <path d="M19.23 15.26a11.53 11.53 0 0 1-2.43.37c-.31 0-.61-.04-.91-.12a1 1 0 0 0-1.01.62l-1.45 3.17a12.03 12.03 0 0 1-6.84-6.84l3.17-1.45a1 1 0 0 0 .62-1.01c-.08-.3-.12-.6-.12-.91a11.53 11.53 0 0 1 .37-2.43l.03-.13c.2-.8-.28-1.63-1.08-1.83l-2.68-.67a1.5 1.5 0 0 0-1.7.92L4.05 3.3a1 1 0 0 0-.09.43c-.04.28-.06.56-.06.85 0 6.85 5.54 12.39 12.39 12.39.29 0 .57-.02.85-.06a1 1 0 0 0 .43-.09l1.6-1.01a1.5 1.5 0 0 0 .92-1.7l-.67-2.68c-.2-.8-1.03-1.28-1.83-1.08l-.13.03z" transform="rotate(135 12 12)" />
  </svg>
);

export default EndCallIcon;
