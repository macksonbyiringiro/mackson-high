import React from 'react';

const MicrophoneMutedIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 24 24" width="24" height="24" className={className} fill="currentColor">
        <path d="M4.41 2.86L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .23 0 .45-.03.66-.08l2.06 2.06c-.71.59-1.61.94-2.59.94-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.41 2.86zM19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4 0v-6c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5 5zm-2 2h-1l-2-2v1c0 1.66 1.34 3 3 3z"/>
    </svg>
);

export default MicrophoneMutedIcon;
