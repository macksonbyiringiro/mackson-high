
import React, { useContext } from 'react';
import { Message, MessageStatus } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import CheckIcon from './icons/CheckIcon';
import DoubleCheckIcon from './icons/DoubleCheckIcon';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const authContext = useContext(AuthContext);
  const isSentByUser = message.senderId === authContext?.currentUserId;

  const getStatusIcon = () => {
    switch (message.status) {
      case MessageStatus.SENT:
        return <CheckIcon className="w-4 h-4" />;
      case MessageStatus.DELIVERED:
        return <DoubleCheckIcon className="w-4 h-4" />;
      case MessageStatus.READ:
        return <DoubleCheckIcon className="w-4 h-4 text-message-blue" />;
      default:
        return null;
    }
  };

  return (
    <div className={`flex ${isSentByUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`rounded-lg px-3 py-2 max-w-sm lg:max-w-xl shadow-sm ${
          isSentByUser
            ? 'bg-light-message-out dark:bg-dark-message-out'
            : 'bg-light-message-in dark:bg-dark-message-in'
        }`}
      >
        <p className="text-sm break-words whitespace-pre-wrap">{message.text}</p>
        <div className="flex justify-end items-center mt-1">
          <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary mr-1">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
          </span>
          {isSentByUser && getStatusIcon()}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
