
import React, { useState, useContext, useRef, useEffect } from 'react';
import { Message, MessageStatus, User } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import CheckIcon from './icons/CheckIcon';
import DoubleCheckIcon from './icons/DoubleCheckIcon';
import SmileyIcon from './icons/SmileyIcon';
import ReactionPicker from './ReactionPicker';
import AudioPlayer from './AudioPlayer';

interface MessageBubbleProps {
  message: Message;
  sender?: User;
  isGroup: boolean;
  onToggleReaction: (messageId: string, emoji: string) => void;
}

const USER_COLORS = [
    'text-red-500', 'text-green-500', 'text-blue-500', 
    'text-purple-500', 'text-yellow-500', 'text-pink-500', 'text-indigo-500'
];

const getUserColor = (userId: string) => {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash % USER_COLORS.length);
  return USER_COLORS[index];
};


const MessageBubble: React.FC<MessageBubbleProps> = ({ message, sender, isGroup, onToggleReaction }) => {
  const authContext = useContext(AuthContext);
  const isSentByUser = message.senderId === authContext?.currentUserId;
  const currentUser = authContext?.currentUser;

  const [isHovered, setIsHovered] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerButtonRef = useRef<HTMLButtonElement>(null);
  
  const handleEmojiSelect = (emoji: string) => {
    onToggleReaction(message.id, emoji);
    setIsPickerOpen(false);
  };
  
  useEffect(() => {
    if (!isPickerOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerButtonRef.current && !pickerButtonRef.current.contains(event.target as Node)) {
        setIsPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isPickerOpen]);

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

  const hasReactions = message.reactions && Object.values(message.reactions).some(arr => arr.length > 0);
  const senderAvatarUrl = sender?.avatarUrl;

  return (
    <div
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`flex items-end ${isSentByUser ? 'justify-end' : 'justify-start'}`}>
        <div className={`flex items-center gap-2 ${isSentByUser ? 'flex-row-reverse' : ''}`}>
          
          <div className="relative">
            <button
              ref={pickerButtonRef}
              onClick={() => setIsPickerOpen(p => !p)}
              className={`absolute -top-3 -translate-y-1/2 z-10 p-1 rounded-full bg-light-bg-panel dark:bg-dark-bg-panel shadow-md transition-opacity group-hover:opacity-100 ${isPickerOpen ? 'opacity-100' : 'opacity-0'} ${isSentByUser ? '-left-4' : '-right-4'}`}
              aria-label="Add reaction"
            >
              <SmileyIcon className="w-5 h-5 text-light-icon dark:text-dark-icon" />
            </button>
            {isPickerOpen && <ReactionPicker onSelectEmoji={handleEmojiSelect} isSentByUser={isSentByUser} />}
          </div>

          <div
            className={`rounded-lg p-1.5 max-w-sm lg:max-w-xl shadow-sm relative ${
              isSentByUser
                ? 'bg-light-message-out dark:bg-dark-message-out'
                : 'bg-light-message-in dark:bg-dark-message-in'
            } ${message.audio ? 'w-72' : ''}`}
          >
             {isGroup && !isSentByUser && sender && (
                <p className={`px-1.5 pt-1 text-sm font-bold ${getUserColor(sender.id)}`}>
                  {sender.name}
                </p>
            )}

            {message.image && (
              <img
                src={`data:${message.image.mimeType};base64,${message.image.base64}`}
                alt="User attachment"
                className="rounded-md mb-1 max-w-full h-auto"
                style={{maxHeight: '300px'}}
              />
            )}
            
            {message.audio && senderAvatarUrl && (
              <AudioPlayer audioData={message.audio} senderAvatarUrl={senderAvatarUrl} isSentByUser={isSentByUser} />
            )}
            
            {(message.text || !message.audio) && (
              <div className="px-1.5 pb-1">
                {message.text && (
                  <p className="text-sm break-words whitespace-pre-wrap">{message.text}</p>
                )}
                <div className="flex justify-end items-center mt-1">
                  <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary mr-1">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </span>
                  {isSentByUser && getStatusIcon()}
                </div>
              </div>
            )}

            {hasReactions && (
               <div className={`absolute -bottom-3 flex flex-wrap gap-1 ${isSentByUser ? 'right-2' : 'left-2'}`}>
                {Object.entries(message.reactions).map(([emoji, userIds]) =>
                  userIds.length > 0 && (
                    <div key={emoji} className="bg-light-bg-panel dark:bg-dark-bg-header px-1.5 py-0.5 rounded-full text-xs flex items-center gap-1 shadow-sm cursor-default border border-light-border dark:border-dark-border">
                      <span>{emoji}</span>
                      <span className="font-semibold text-light-text-secondary dark:text-dark-text-primary">{userIds.length}</span>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
