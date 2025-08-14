import React from 'react';
import { Chat } from '../types';
import ChatListItem from './ChatListItem';
import { users, CURRENT_USER_ID } from '../constants';
import KebabMenuIcon from './icons/KebabMenuIcon';

interface SidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onShowSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ chats, activeChatId, onSelectChat, onShowSettings }) => {
  const currentUser = users[CURRENT_USER_ID];

  return (
    <aside className="w-[30%] min-w-[300px] max-w-[500px] h-full flex flex-col border-r border-light-border dark:border-dark-border bg-light-bg-panel dark:bg-dark-bg-panel">
      <header className="flex items-center justify-between p-2 h-[60px] bg-light-bg-header dark:bg-dark-bg-header">
        <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-10 h-10 rounded-full" />
        <div className="flex items-center space-x-1">
            <button onClick={onShowSettings} className="p-2 rounded-full text-light-icon dark:text-dark-icon hover:bg-light-hover dark:hover:bg-dark-hover transition-colors" aria-label="Open settings">
              <KebabMenuIcon />
            </button>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto">
        {chats.map(chat => (
          <ChatListItem
            key={chat.id}
            chat={chat}
            isActive={chat.id === activeChatId}
            onSelect={() => onSelectChat(chat.id)}
          />
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;