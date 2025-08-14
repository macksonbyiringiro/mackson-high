
import React, { useContext, useState, useRef, useEffect } from 'react';
import { Chat, User } from '../types';
import PhoneIcon from './icons/PhoneIcon';
import VideoIcon from './icons/VideoIcon';
import UsersIcon from './icons/UsersIcon';
import KebabMenuIcon from './icons/KebabMenuIcon';
import { AuthContext } from '../contexts/AuthContext';
import { SettingsContext } from '../contexts/SettingsContext';

interface ChatHeaderProps {
  chat: Chat;
  otherUser: User | null; // Null for group chats
  isTyping: boolean;
  onStartCall: (user: User) => void;
  onOpenGroupInfo: () => void;
  onBlockUser: () => void;
  onUnblockUser: () => void;
  onReportUser: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ chat, otherUser, isTyping, onStartCall, onOpenGroupInfo, onBlockUser, onUnblockUser, onReportUser }) => {
  const { currentUser } = useContext(AuthContext);
  const { settings } = useContext(SettingsContext)!;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const isGroup = chat.isGroup;

  const isBlockedByMe = !isGroup && currentUser?.blockedUserIds?.includes(otherUser?.id || '');
  const isBlockedByOther = !isGroup && otherUser?.blockedUserIds?.includes(currentUser?.id || '');
  const isBlocked = isBlockedByMe || isBlockedByOther;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCallClick = () => {
    if (otherUser && !isBlocked) {
        onStartCall(otherUser);
    }
  };
  
  const displayName = isGroup ? chat.name : (isBlockedByOther ? 'React Messenger User' : otherUser?.name);
  
  const participantsNames = chat.participants
    .filter(p => p.id !== currentUser?.id)
    .map(p => p.name)
    .join(', ');

  const defaultAvatar = 'https://i.pravatar.cc/150?u=default';
  const displayAvatarUrl = isGroup ? chat.iconUrl : (isBlockedByOther ? defaultAvatar : otherUser?.avatarUrl);
  
  // Privacy-aware status text
  const canSeeStatus = !isGroup && !isBlockedByOther && (settings.privacy.lastSeen === 'everyone'); // Simplified: 'my-contacts' is treated as 'everyone' in this demo
  const statusText = isGroup ? participantsNames : (isBlockedByOther ? ' ' : (canSeeStatus && isTyping ? 'typing...' : (canSeeStatus ? 'online' : ' ')));


  return (
    <header 
      onClick={isGroup ? onOpenGroupInfo : undefined}
      className={`flex items-center p-2 h-[60px] bg-light-bg-header dark:bg-dark-bg-header border-b border-light-border dark:border-dark-border ${isGroup ? 'cursor-pointer' : ''}`}
    >
        {displayAvatarUrl ? (
            <img src={displayAvatarUrl} alt={displayName} className="w-10 h-10 rounded-full mr-4 object-cover" />
        ) : (
             <div className="w-10 h-10 rounded-full mr-4 bg-light-bg-panel dark:bg-dark-bg-panel flex items-center justify-center">
                <UsersIcon className="w-6 h-6 text-light-icon dark:text-dark-icon" />
            </div>
        )}
      <div className="flex-1 overflow-hidden">
        <h2 className="font-semibold text-light-text-primary dark:text-dark-text-primary truncate">{displayName}</h2>
        <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary capitalize truncate h-4">
          {statusText}
        </p>
      </div>
      {!isGroup && otherUser && (
        <div className="flex items-center space-x-2 pr-2">
            <button onClick={handleCallClick} disabled={isBlocked} className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Start video call">
            <VideoIcon />
            </button>
            <button onClick={handleCallClick} disabled={isBlocked} className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Start voice call">
            <PhoneIcon />
            </button>
             <div ref={menuRef} className="relative">
                <button onClick={() => setMenuOpen(o => !o)} className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="More options">
                    <KebabMenuIcon />
                </button>
                {menuOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-light-bg-panel dark:bg-dark-bg-header rounded-md shadow-lg z-50 border border-light-border dark:border-dark-border py-1">
                        <button onClick={() => { isBlockedByMe ? onUnblockUser() : onBlockUser(); setMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-light-text-primary dark:text-dark-text-primary hover:bg-light-hover dark:hover:bg-dark-hover">
                            {isBlockedByMe ? 'Unblock' : 'Block'}
                        </button>
                        <button onClick={() => { onReportUser(); setMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-light-text-primary dark:text-dark-text-primary hover:bg-light-hover dark:hover:bg-dark-hover">
                            Report
                        </button>
                    </div>
                )}
            </div>
        </div>
      )}
    </header>
  );
};

export default ChatHeader;
