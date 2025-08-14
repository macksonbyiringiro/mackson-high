
import React, { useState } from 'react';
import { Chat, User } from '../types';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import UsersIcon from './icons/UsersIcon';
import PencilIcon from './icons/PencilIcon';
import LogoutIcon from './icons/LogoutIcon';
import UserPlusIcon from './icons/UserPlusIcon';

interface GroupInfoProps {
  chat: Chat;
  users: { [id: string]: User };
  currentUserId: string;
  onClose: () => void;
  onUpdateGroup: (updatedChat: Chat) => void;
  onExitGroup: (chatId: string) => void;
}

const GroupInfo: React.FC<GroupInfoProps> = ({ chat, users, currentUserId, onClose, onUpdateGroup, onExitGroup }) => {

  return (
    <div className="absolute inset-0 bg-light-bg dark:bg-dark-bg flex flex-col w-full h-full z-30 animate-slide-in-left">
      <header className="flex items-center p-4 h-[60px] bg-light-bg-header dark:bg-dark-bg-header text-light-text-primary dark:text-dark-text-primary sticky top-0 z-10 shadow-sm">
        <button onClick={onClose} className="p-2 -ml-2 mr-4 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Go back">
          <ArrowLeftIcon className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-semibold">Group Info</h2>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 text-center border-b border-light-border dark:border-dark-border">
          <div className="relative inline-block mb-4">
            {chat.iconUrl ? (
                <img src={chat.iconUrl} alt={chat.name} className="w-40 h-40 rounded-full mx-auto object-cover" />
            ) : (
                <div className="w-40 h-40 rounded-full bg-light-bg-header dark:bg-dark-bg-header flex items-center justify-center">
                    <UsersIcon className="w-20 h-20 text-light-icon dark:text-dark-icon" />
                </div>
            )}
            <button className="absolute bottom-2 right-2 bg-teal-green text-white p-3 rounded-full shadow-lg hover:bg-teal-green-dark" aria-label="Edit group icon" onClick={() => alert('Feature coming soon!')}>
              <PencilIcon className="w-5 h-5"/>
            </button>
          </div>
          <div className="flex items-center justify-center mt-1">
            <h2 className="text-2xl font-semibold text-light-text-primary dark:text-dark-text-primary">{chat.name}</h2>
            <button className="text-light-icon dark:text-dark-icon p-2 ml-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Edit group name" onClick={() => alert('Feature coming soon!')}>
                <PencilIcon className="w-5 h-5"/>
            </button>
          </div>
          <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Group • {chat.participants.length} participants</p>
        </div>

        <div className="px-4 pt-6 pb-2"><h3 className="font-semibold text-teal-green-dark dark:text-teal-green text-sm">{chat.participants.length} PARTICIPANTS</h3></div>
        
        <div onClick={() => alert('Feature coming soon!')} className="flex items-center p-4 cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover transition-colors">
            <div className="w-12 h-12 rounded-full mr-4 bg-teal-green flex items-center justify-center">
                <UserPlusIcon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
                <h3 className="text-base font-semibold text-light-text-primary dark:text-dark-text-primary">Add participants</h3>
            </div>
        </div>
        
        {chat.participants.map(user => (
          <div key={user.id} className="flex items-center p-4">
            <img src={user.avatarUrl} alt={user.name} className="w-12 h-12 rounded-full mr-4" />
            <div className="flex-1">
              <h3 className="text-base text-light-text-primary dark:text-dark-text-primary">{user.name}</h3>
              <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary truncate">{user.systemInstruction || 'Hey there!'}</p>
            </div>
            {user.id === currentUserId && <span className="text-sm text-light-text-secondary dark:text-dark-text-secondary">You</span>}
          </div>
        ))}
        
        <div className="p-2">
            <div onClick={() => { if(window.confirm('Are you sure you want to exit this group?')) onExitGroup(chat.id) }} className="flex items-center p-4 cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover transition-colors rounded-lg">
                <LogoutIcon className="w-6 h-6 mr-6 text-red-500" />
                <span className="text-red-500 font-semibold">Exit group</span>
            </div>
        </div>
      </div>
    </div>
  );
};


const UserPlusIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="8.5" cy="7" r="4"></circle>
    <line x1="20" y1="8" x2="20" y2="14"></line>
    <line x1="17" y1="11" x2="23" y2="11"></line>
  </svg>
);


export default GroupInfo;
