
import React, { useContext } from 'react';
import { Chat } from '../types';
import ChatListItem from './ChatListItem';
import { AuthContext } from '../contexts/AuthContext';
import KebabMenuIcon from './icons/KebabMenuIcon';
import PencilIcon from './icons/PencilIcon';


interface SidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onShowSettings: () => void;
  onNewChat: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ chats, activeChatId, onSelectChat, onShowSettings, onNewChat }) => {
  const authContext = useContext(AuthContext);
  const currentUser = authContext?.currentUser;

  if (!currentUser) return null;

  return (
    <aside className="w-[30%] min-w-[300px] max-w-[500px] h-full flex flex-col border-r border-light-border dark:border-dark-border bg-light-bg-panel dark:bg-dark-bg-panel">
      <header className="flex items-center justify-between p-2 h-[60px] bg-light-bg-header dark:bg-dark-bg-header">
        <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-10 h-10 rounded-full" />
        <div className="flex items-center space-x-1">
            <button onClick={onNewChat} className="p-2 rounded-full text-light-icon dark:text-dark-icon hover:bg-light-hover dark:hover:bg-dark-hover transition-colors" aria-label="New chat">
              <PencilIcon className="w-6 h-6" />
            </button>
            <button onClick={onShowSettings} className="p-2 rounded-full text-light-icon dark:text-dark-icon hover:bg-light-hover dark:hover:bg-dark-hover transition-colors" aria-label="Open settings">
              <KebabMenuIcon />
            </button>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto">
        {chats.length > 0 ? (
          chats.map(chat => (
            <ChatListItem
              key={chat.id}
              chat={chat}
              isActive={chat.id === activeChatId}
              onSelect={() => onSelectChat(chat.id)}
            />
          ))
        ) : (
          <div className="p-8 text-center text-sm text-light-text-secondary dark:text-dark-text-secondary">
            <p>No chats yet.</p>
            <p>Click the pencil icon above to start a new chat.</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
