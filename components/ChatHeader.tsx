import React from 'react';
import { User } from '../types';
import PhoneIcon from './icons/PhoneIcon';
import VideoIcon from './icons/VideoIcon';

interface ChatHeaderProps {
  user: User;
  isTyping: boolean;
  onStartCall: (user: User) => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ user, isTyping, onStartCall }) => {
  const handleCallClick = () => {
    onStartCall(user);
  };

  return (
    <header className="flex items-center p-2 h-[60px] bg-light-bg-header dark:bg-dark-bg-header border-b border-light-border dark:border-dark-border">
      <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full mr-4" />
      <div className="flex-1">
        <h2 className="font-semibold text-light-text-primary dark:text-dark-text-primary">{user.name}</h2>
        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary capitalize">
          {isTyping ? 'typing...' : 'online'}
        </p>
      </div>
      <div className="flex items-center space-x-4 pr-4">
        <button onClick={handleCallClick} className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Start video call">
          <VideoIcon />
        </button>
        <button onClick={handleCallClick} className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Start voice call">
          <PhoneIcon />
        </button>
      </div>
    </header>
  );
};

export default ChatHeader;