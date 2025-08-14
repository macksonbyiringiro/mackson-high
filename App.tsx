import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { initialChats } from './constants';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Splash from './components/Splash';
import Settings from './components/Settings';
import { Chat, Theme } from './types';
import { SettingsContext, defaultSettings, Settings as AppSettings } from './contexts/SettingsContext';

function App() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [chats, setChats] = useState<Chat[]>(initialChats);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const applyTheme = (theme: Theme) => {
      if (theme === 'system') {
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.classList.toggle('dark', systemPrefersDark);
      } else {
        document.documentElement.classList.toggle('dark', theme === 'dark');
      }
    };
    
    applyTheme(settings.theme);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (settings.theme === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [settings.theme]);

  const settingsValue = useMemo(() => ({ settings, setSettings }), [settings]);

  const sortedChats = useMemo(() => {
    return [...chats].sort((a, b) => {
      const lastMessageA = a.messages[a.messages.length - 1];
      const lastMessageB = b.messages[b.messages.length - 1];
      if (!lastMessageA) return 1;
      if (!lastMessageB) return -1;
      return lastMessageB.timestamp - lastMessageA.timestamp;
    });
  }, [chats]);
  
  const activeChat = useMemo(() => chats.find(c => c.id === activeChatId), [chats, activeChatId]);

  const updateChat = (updatedChat: Chat) => {
    setChats(prevChats => prevChats.map(chat => chat.id === updatedChat.id ? updatedChat : chat));
  };

  return (
    <SettingsContext.Provider value={settingsValue}>
      <div className="h-screen w-screen text-light-text-primary dark:text-dark-text-primary overflow-hidden flex antialiased relative">
        <div className="w-full h-full flex">
          <Sidebar
            chats={sortedChats}
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId}
            onShowSettings={() => setShowSettings(true)}
          />
          <main className="flex-1 h-full flex flex-col bg-light-bg-panel dark:bg-dark-bg">
             {activeChat ? (
                <ChatWindow key={activeChat.id} chat={activeChat} onUpdateChat={updateChat} />
             ) : (
                <Splash />
             )}
          </main>
        </div>
        {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      </div>
    </SettingsContext.Provider>
  );
}

export default App;