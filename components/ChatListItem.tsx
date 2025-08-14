
import React, { useContext } from 'react';
import { Chat } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import UsersIcon from './icons/UsersIcon';

interface ChatListItemProps {
  chat: Chat;
  isActive: boolean;
  onSelect: () => void;
}

const ChatListItem: React.FC<ChatListItemProps> = ({ chat, isActive, onSelect }) => {
  const authContext = useContext(AuthContext);
  const currentUser = authContext?.currentUser;
  const otherUser = !chat.isGroup ? chat.participants.find(p => p.id !== currentUser?.id) : null;
  const lastMessage = chat.messages[chat.messages.length - 1];
  
  const isBlockedByOther = otherUser?.blockedUserIds?.includes(currentUser?.id || '');

  const displayName = chat.isGroup ? chat.name : (isBlockedByOther ? 'React Messenger User' : otherUser?.name);
  
  const defaultAvatar = 'https://i.pravatar.cc/150?u=default';

  const displayAvatarUrl = chat.isGroup 
    ? chat.iconUrl 
    : isBlockedByOther ? defaultAvatar : otherUser?.avatarUrl;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }
    return date.toLocaleDateString();
  };

  return (
    <div
      onClick={onSelect}
      className={`flex items-center p-3 cursor-pointer border-b border-light-border dark:border-dark-border ${
        isActive ? 'bg-light-hover dark:bg-dark-hover' : 'hover:bg-light-hover dark:hover:bg-dark-hover'
      }`}
    >
        {displayAvatarUrl ? (
            <img src={displayAvatarUrl} alt={displayName} className="w-12 h-12 rounded-full mr-4 object-cover" />
        ) : (
            <div className="w-12 h-12 rounded-full mr-4 bg-light-bg-header dark:bg-dark-bg-header flex items-center justify-center">
                <UsersIcon className="w-6 h-6 text-light-icon dark:text-dark-icon" />
            </div>
        )}
      <div className="flex-1 overflow-hidden">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-light-text-primary dark:text-dark-text-primary truncate">{displayName}</h3>
          {lastMessage && (
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
              {formatDate(lastMessage.timestamp)}
            </p>
          )}
        </div>
        <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary truncate">
          {lastMessage ? lastMessage.text : 'No messages yet'}
        </p>
      </div>
    </div>
  );
};

export default ChatListItem;
