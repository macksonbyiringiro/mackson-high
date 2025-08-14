
import React, { useCallback, useContext } from 'react';
import { User } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import UsersIcon from './icons/UsersIcon';

interface NewChatProps {
  users: { [id: string]: User };
  onClose: () => void;
  onCreateChat: (userId: string) => void;
  onNewGroup: () => void;
}

const NewChat: React.FC<NewChatProps> = ({ users, onClose, onCreateChat, onNewGroup }) => {
  const authContext = useContext(AuthContext);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const availableContacts = Object.values(users).filter(
      user => user.id !== authContext?.currentUserId && user.id !== 'me' // Also exclude original demo user
  );

  return (
    <div
      className={`absolute inset-0 bg-light-bg dark:bg-dark-bg flex flex-col w-full h-full z-20 animate-slide-in-left`}
    >
      <header className="flex items-center p-4 h-[60px] bg-light-bg-header dark:bg-dark-bg-header text-light-text-primary dark:text-dark-text-primary sticky top-0 z-10 shadow-sm">
        <button onClick={handleClose} className="p-2 -ml-2 mr-4 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Go back">
          <ArrowLeftIcon className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-semibold">New Chat</h2>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div onClick={onNewGroup} className="flex items-center p-4 cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover transition-colors">
            <div className="w-12 h-12 rounded-full mr-4 bg-teal-green flex items-center justify-center">
                <UsersIcon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
                <h3 className="text-base font-semibold text-light-text-primary dark:text-dark-text-primary">New Group</h3>
            </div>
        </div>
        <div className="px-4 pt-6 pb-2"><h3 className="font-semibold text-teal-green-dark dark:text-teal-green text-sm">CONTACTS ON REACT MESSENGER</h3></div>
        {availableContacts.map(user => (
            <div key={user.id} onClick={() => onCreateChat(user.id)} className="flex items-center p-4 cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover transition-colors">
                <img src={user.avatarUrl} alt={user.name} className="w-12 h-12 rounded-full mr-4" />
                <div className="flex-1">
                    <h3 className="text-base text-light-text-primary dark:text-dark-text-primary">{user.name}</h3>
                    <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary truncate">{user.systemInstruction}</p>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default NewChat;
