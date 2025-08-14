
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { initialChats, initialUsers } from './constants';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Splash from './components/Splash';
import Settings from './components/Settings';
import AuthFlow from './components/AuthFlow';
import NewChat from './components/NewChat';
import CreateGroup from './components/CreateGroup';
import GroupInfo from './components/GroupInfo';
import VideoCallView from './components/VideoCallView';
import { Chat, Theme, User, Report } from './types';
import { SettingsContext, defaultSettings, Settings as AppSettings } from './contexts/SettingsContext';
import { AuthContext } from './contexts/AuthContext';

function App() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [users, setUsers] = useState<{ [id: string]: User }>(initialUsers);
  const [chats, setChats] = useState<Chat[]>(initialChats);
  const [reports, setReports] = useState<Report[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [viewingGroupInfo, setViewingGroupInfo] = useState<Chat | null>(null);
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
      systemInstruction: profile.about,
      blockedUserIds: [],
    };
    setUsers(prev => ({ ...prev, [newUserId]: newUser }));
    setCurrentUserId(newUserId);
  }, []);

  const handleCreateChat = useCallback((peerId: string) => {
    if (!currentUser) return;

    const existingChat = chats.find(chat =>
      !chat.isGroup &&
      chat.participants.length === 2 &&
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
  
  const handleCreateGroup = useCallback((details: { name: string; memberIds: string[] }) => {
    if (!currentUser) return;
    const participants = [currentUser, ...details.memberIds.map(id => users[id])];
    const newGroup: Chat = {
        id: `group-${Date.now()}`,
        name: details.name,
        iconUrl: `https://picsum.photos/seed/${details.name.replace(/\s/g, '-')}/200/200`,
        isGroup: true,
        participants,
        messages: [],
    };
    setChats(prev => [newGroup, ...prev]);
    setActiveChatId(newGroup.id);
    setShowCreateGroup(false);
  }, [currentUser, users]);

  const userChats = useMemo(() => {
    if (!currentUser) return [];

    const getHydratedChats = (allChats: Chat[]) => {
        return allChats.map(chat => ({
            ...chat,
            participants: chat.participants.map(p => users[p.id] || p)
        }));
    };

    const hydratedChats = getHydratedChats(chats);

    return hydratedChats
      .filter(chat => chat.participants.some(p => p.id === currentUser.id))
      .sort((a, b) => {
        const lastMessageA = a.messages[a.messages.length - 1];
        const lastMessageB = b.messages[b.messages.length - 1];
        if (!lastMessageA) return 1;
        if (!lastMessageB) return -1;
        return lastMessageB.timestamp - lastMessageA.timestamp;
      });
  }, [chats, currentUser, users]);
  
  const activeChat = useMemo(() => {
    const chat = chats.find(c => c.id === activeChatId);
    if (!chat) return undefined;
    
    return {
        ...chat,
        participants: chat.participants.map(p => users[p.id] || p)
    };
  }, [chats, activeChatId, users]);

  const updateChat = (updatedChat: Chat) => {
    setChats(prevChats => prevChats.map(chat => chat.id === updatedChat.id ? updatedChat : chat));
  };
  
  const handleUpdateGroup = useCallback((updatedChat: Chat) => {
    updateChat(updatedChat);
    setViewingGroupInfo(updatedChat);
  }, []);

  const handleExitGroup = useCallback((chatId: string) => {
    if (!currentUser) return;
    setChats(prev => prev.map(c => {
        if (c.id === chatId) {
            return {
                ...c,
                participants: c.participants.filter(p => p.id !== currentUser.id)
            };
        }
        return c;
    }));
    if(activeChatId === chatId) {
        setActiveChatId(null);
    }
    setViewingGroupInfo(null);
  }, [currentUser, activeChatId]);

  const handleBlockUser = useCallback((userIdToBlock: string) => {
    if (!currentUser) return;
    if (window.confirm(`Block ${users[userIdToBlock].name}? Blocked contacts will no longer be able to call you or send you messages.`)) {
        setUsers(prev => ({
            ...prev,
            [currentUser.id]: {
                ...prev[currentUser.id],
                blockedUserIds: [...new Set([...(prev[currentUser.id].blockedUserIds || []), userIdToBlock])]
            }
        }));
    }
  }, [currentUser, users]);

  const handleUnblockUser = useCallback((userIdToUnblock: string) => {
      if (!currentUser) return;
      setUsers(prev => ({
          ...prev,
          [currentUser.id]: {
              ...prev[currentUser.id],
              blockedUserIds: (prev[currentUser.id].blockedUserIds || []).filter(id => id !== userIdToUnblock)
          }
      }));
  }, [currentUser]);
  
  const handleReportUser = useCallback((userIdToReport: string) => {
    if (!currentUser) return;
    const reason = window.prompt(`Please provide a reason for reporting ${users[userIdToReport].name}. This user will also be blocked for you.`);
    if (reason && reason.trim()) {
        const newReport: Report = {
            reporterId: currentUser.id,
            reportedId: userIdToReport,
            reason: reason,
            timestamp: Date.now(),
        };
        setReports(prev => [...prev, newReport]);
        handleBlockUser(userIdToReport); // Automatically block user upon reporting
        console.log("User reported (admin notification):", newReport);
        alert('Report sent. This user has been blocked.');
    }
  }, [currentUser, users, handleBlockUser]);


  const handleStartCall = useCallback((peerUser: User) => {
    if (!currentUser) return;
    const isBlockedByMe = currentUser.blockedUserIds?.includes(peerUser.id);
    const isBlockedByOther = peerUser.blockedUserIds?.includes(currentUser.id);
    if (isBlockedByMe || isBlockedByOther) {
      alert("Cannot start call. This user is blocked.");
      return;
    }
    setCallState({ active: true, withUser: peerUser });
  }, [currentUser]);

  const handleEndCall = useCallback(() => {
    setCallState({ active: false, withUser: null });
  }, []);
  
  const settingsValue = useMemo(() => ({ settings, setSettings }), [settings]);
  const authValue = useMemo(() => ({ currentUserId, currentUser }), [currentUserId, currentUser]);

  if (!currentUser) {
    return <AuthFlow onRegister={handleRegister} onLogin={setCurrentUserId} users={users} />;
  }
  
  return (
    <SettingsContext.Provider value={settingsValue}>
    <AuthContext.Provider value={authValue}>
        {callState.active && callState.withUser ? (
             <VideoCallView
                user={callState.withUser}
                onEndCall={handleEndCall}
                localUser={currentUser}
             />
        ) : (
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
                    <ChatWindow 
                      key={activeChat.id} 
                      chat={activeChat} 
                      onUpdateChat={updateChat} 
                      onStartCall={handleStartCall} 
                      onOpenGroupInfo={() => setViewingGroupInfo(activeChat)}
                      onBlockUser={handleBlockUser}
                      onUnblockUser={handleUnblockUser}
                      onReportUser={handleReportUser}
                    />
                 ) : (
                    <Splash />
                 )}
              </main>
            </div>
            {showSettings && <Settings 
                onClose={() => setShowSettings(false)} 
                chats={userChats}
                users={users}
                onUnblockUser={handleUnblockUser}
            />}
            {showNewChat && <NewChat 
                users={users} 
                onCreateChat={handleCreateChat} 
                onClose={() => setShowNewChat(false)}
                onNewGroup={() => {
                  setShowNewChat(false);
                  setShowCreateGroup(true);
                }}
            />}
            {showCreateGroup && currentUser && <CreateGroup
                contacts={Object.values(users).filter(u => u.id !== currentUser.id && u.id !== 'me')}
                onClose={() => setShowCreateGroup(false)}
                onCreate={handleCreateGroup}
            />}
            {viewingGroupInfo && currentUser && <GroupInfo
                chat={viewingGroupInfo}
                users={users}
                onClose={() => setViewingGroupInfo(null)}
                onUpdateGroup={handleUpdateGroup}
                onExitGroup={handleExitGroup}
                currentUserId={currentUser.id}
            />}

          </div>
        )}
    </AuthContext.Provider>
    </SettingsContext.Provider>
  );
}

export default App;
