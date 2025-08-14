
import React from 'react';

const PlayIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 24 24" width="24" height="24" className={className} fill="currentColor">
        <path d="M8 5v14l11-7z"></path>
    </svg>
);

export default PlayIcon;