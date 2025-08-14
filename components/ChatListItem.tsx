
import React, { useContext } from 'react';
import { Chat } from '../types';
import { AuthContext } from '../contexts/AuthContext';

interface ChatListItemProps {
  chat: Chat;
  isActive: boolean;
  onSelect: () => void;
}

const ChatListItem: React.FC<ChatListItemProps> = ({ chat, isActive, onSelect }) => {
  const authContext = useContext(AuthContext);
  const otherUser = chat.participants.find(p => p.id !== authContext?.currentUserId);
  const lastMessage = chat.messages[chat.messages.length - 1];

  if (!otherUser) return null;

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
      <img src={otherUser.avatarUrl} alt={otherUser.name} className="w-12 h-12 rounded-full mr-4" />
      <div className="flex-1 overflow-hidden">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-light-text-primary dark:text-dark-text-primary truncate">{otherUser.name}</h3>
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
