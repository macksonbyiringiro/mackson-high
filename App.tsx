
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { initialChats, initialUsers } from './constants';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Splash from './components/Splash';
import Settings from './components/Settings';
import AuthFlow from './components/AuthFlow';
import NewChat from './components/NewChat';
import VideoCallView from './components/VideoCallView';
import { Chat, Theme, User } from './types';
import { SettingsContext, defaultSettings, Settings as AppSettings } from './contexts/SettingsContext';
import { AuthContext } from './contexts/AuthContext';

function App() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [users, setUsers] = useState<{ [id: string]: User }>(initialUsers);
  const [chats, setChats] = useState<Chat[]>(initialChats);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [callState, setCallState] = useState<{ active: boolean; withUser: User | null }>({ active: false, withUser: null });

  useEffect(() => {
    const applyTheme = (theme: Theme) => {
      const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', isDark);
    };
    
    applyTheme(settings.theme);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => settings.theme === 'system' && applyTheme('system');

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [settings.theme]);

  const currentUser = useMemo(() => (currentUserId ? users[currentUserId] : null), [currentUserId, users]);

  const handleRegister = useCallback((profile: { name: string; about: string }) => {
    const newUserId = `user-${Date.now()}`;
    const newUser: User = {
      id: newUserId,
      name: profile.name,
      avatarUrl: `https://picsum.photos/seed/${newUserId}/200/200`,
      systemInstruction: profile.about, // Using 'about' as system instruction for demo purposes
    };
    setUsers(prev => ({ ...prev, [newUserId]: newUser }));
    setCurrentUserId(newUserId);
  }, []);

  const handleCreateChat = useCallback((peerId: string) => {
    if (!currentUser) return;

    const existingChat = chats.find(chat =>
      chat.participants.some(p => p.id === currentUser.id) &&
      chat.participants.some(p => p.id === peerId)
    );

    if (existingChat) {
      setActiveChatId(existingChat.id);
    } else {
      const newChat: Chat = {
        id: `chat-${Date.now()}`,
        participants: [currentUser, users[peerId]],
        messages: [],
      };
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(newChat.id);
    }
    setShowNewChat(false);
  }, [currentUser, chats, users]);

  const userChats = useMemo(() => {
    if (!currentUser) return [];
    return chats
      .filter(chat => chat.participants.some(p => p.id === currentUser.id))
      .sort((a, b) => {
        const lastMessageA = a.messages[a.messages.length - 1];
        const lastMessageB = b.messages[b.messages.length - 1];
        if (!lastMessageA) return 1;
        if (!lastMessageB) return -1;
        return lastMessageB.timestamp - lastMessageA.timestamp;
      });
  }, [chats, currentUser]);
  
  const activeChat = useMemo(() => chats.find(c => c.id === activeChatId), [chats, activeChatId]);

  const updateChat = (updatedChat: Chat) => {
    setChats(prevChats => prevChats.map(chat => chat.id === updatedChat.id ? updatedChat : chat));
  };

  const handleStartCall = useCallback((peerUser: User) => {
    setCallState({ active: true, withUser: peerUser });
  }, []);

  const handleEndCall = useCallback(() => {
    setCallState({ active: false, withUser: null });
  }, []);
  
  const settingsValue = useMemo(() => ({ settings, setSettings }), [settings]);
  const authValue = useMemo(() => ({ currentUserId, currentUser }), [currentUserId, currentUser]);

  if (!currentUser) {
    return <AuthFlow onRegister={handleRegister} onLogin={setCurrentUserId} users={users} />;
  }

  if (callState.active && callState.withUser) {
    return (
      <AuthContext.Provider value={authValue}>
        <VideoCallView
          user={callState.withUser}
          onEndCall={handleEndCall}
          localUser={currentUser}
        />
      </AuthContext.Provider>
    );
  }


  return (
    <SettingsContext.Provider value={settingsValue}>
    <AuthContext.Provider value={authValue}>
      <div className="h-screen w-screen text-light-text-primary dark:text-dark-text-primary overflow-hidden flex antialiased relative">
        <div className="w-full h-full flex">
          <Sidebar
            chats={userChats}
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId}
            onShowSettings={() => setShowSettings(true)}
            onNewChat={() => setShowNewChat(true)}
          />
          <main className="flex-1 h-full flex flex-col bg-light-bg-panel dark:bg-dark-bg">
             {activeChat ? (
                <ChatWindow key={activeChat.id} chat={activeChat} onUpdateChat={updateChat} onStartCall={handleStartCall} />
             ) : (
                <Splash />
             )}
          </main>
        </div>
        {showSettings && <Settings onClose={() => setShowSettings(false)} chats={userChats} />}
        {showNewChat && <NewChat users={users} onCreateChat={handleCreateChat} onClose={() => setShowNewChat(false)} />}
      </div>
    </AuthContext.Provider>
    </SettingsContext.Provider>
  );
}

export default App;