import React from 'react';

const VideoOffIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" className={className} fill="currentColor">
    <path d="M21 6.5l-4 4V7c0-1.1-.9-2-2-2H7.83l6.07 6.07L21 13.5zM3.27 2L2 3.27l.69.69L4.17 5H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c.21 0 .42-.04.62-.09L20.73 21 22 19.73 3.27 2zM15 17H4V7.17l11 11V17z"/>
  </svg>
);

export default VideoOffIcon;
