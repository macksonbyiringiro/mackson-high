
import React, { useState, useCallback, useContext } from 'react';
import { SettingsContext } from '../contexts/SettingsContext';
import { AuthContext } from '../contexts/AuthContext';
import { Theme, User, Chat } from '../types';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import UserIcon from './icons/UserIcon';
import PencilIcon from './icons/PencilIcon';
import KeyIcon from './icons/KeyIcon';
import ChatBubbleIcon from './icons/ChatBubbleIcon';
import BellIcon from './icons/BellIcon';
import DataUsageIcon from './icons/DataUsageIcon';
import HelpIcon from './icons/HelpIcon';
import LogoutIcon from './icons/LogoutIcon';
import LockIcon from './icons/LockIcon';
import WallpaperIcon from './icons/WallpaperIcon';
import PaletteIcon from './icons/PaletteIcon';
import RadioButtonCheckedIcon from './icons/RadioButtonCheckedIcon';
import RadioButtonUncheckedIcon from './icons/RadioButtonUncheckedIcon';
import CheckboxCheckedIcon from './icons/CheckboxCheckedIcon';
import CheckboxUncheckedIcon from './icons/CheckboxUncheckedIcon';
import InfoIcon from './icons/InfoIcon';
import BackupIcon from './icons/BackupIcon';
import Spinner from './Spinner';
import UserXIcon from './icons/UserXIcon';

type View = 'main' | 'profile' | 'privacy' | 'theme' | 'chats' | 'notifications' | 'storage' | 'help' | 'storage-mobile' | 'storage-wifi' | 'privacy-last-seen' | 'privacy-profile-photo' | 'privacy-about' | 'help-center' | 'contact-us' | 'privacy-policy' | 'app-info' | 'chat-backup' | 'blocked';
type PrivacyAudience = 'everyone' | 'my-contacts' | 'nobody';
type MediaAutoDownload = { photos: boolean; audio: boolean; videos: boolean; documents: boolean; };

interface SettingsProps {
  onClose: () => void;
  chats: Chat[];
  users: { [id: string]: User };
  onUnblockUser: (userId: string) => void;
}

const SettingsHeader: React.FC<{ title: string; onBack: () => void; }> = ({ title, onBack }) => (
  <header className="flex items-center p-4 h-[60px] bg-light-bg-header dark:bg-dark-bg-header text-light-text-primary dark:text-dark-text-primary sticky top-0 z-10 shadow-sm">
    <button onClick={onBack} className="p-2 -ml-2 mr-4 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Go back">
      <ArrowLeftIcon className="w-6 h-6" />
    </button>
    <h2 className="text-xl font-semibold">{title}</h2>
  </header>
);

const SettingsListItem: React.FC<{ icon?: React.ReactNode; title: string; subtitle?: string; onClick?: () => void; children?: React.ReactNode; }> = ({ icon, title, subtitle, onClick, children }) => (
  <div onClick={onClick} className={`flex items-center p-4 ${onClick ? 'cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover' : ''} transition-colors`}>
    {icon ? <div className="mr-6 text-light-icon dark:text-dark-icon w-6 flex items-center justify-center">{icon}</div> : <div className="w-6 mr-6" />}
    <div className="flex-1">
      <h3 className="text-base text-light-text-primary dark:text-dark-text-primary">{title}</h3>
      {subtitle && <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const SectionHeader: React.FC<{ title: string; }> = ({ title }) => (
    <div className="px-4 pt-6 pb-2"><h3 className="font-semibold text-teal-green-dark dark:text-teal-green text-sm">{title.toUpperCase()}</h3></div>
);

const InfoText: React.FC<{ children: React.ReactNode; }> = ({ children }) => (
    <p className="px-4 text-sm text-light-text-secondary dark:text-dark-text-secondary mt-2">{children}</p>
);

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean; }> = ({ checked, onChange, disabled }) => (
    <button onClick={() => !disabled && onChange(!checked)} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${checked ? 'bg-teal-green' : 'bg-gray-300 dark:bg-gray-600'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
);

const RadioButton: React.FC<{ label: string; checked: boolean; onChange: () => void; }> = ({ label, checked, onChange }) => (
    <label className="flex items-center p-4 cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover" onClick={onChange}>
        <div className="mr-6">
            {checked ? <RadioButtonCheckedIcon className="w-6 h-6 text-teal-green" /> : <RadioButtonUncheckedIcon className="w-6 h-6 text-light-icon dark:text-dark-icon" />}
        </div>
        <span>{label}</span>
    </label>
);

const Checkbox: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void; }> = ({ label, checked, onChange }) => (
    <label className="flex items-center p-4 cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover" onClick={() => onChange(!checked)}>
        <div className="mr-6">
            {checked ? <CheckboxCheckedIcon className="w-6 h-6 text-teal-green" /> : <CheckboxUncheckedIcon className="w-6 h-6 text-light-icon dark:text-dark-icon" />}
        </div>
        <span>{label}</span>
    </label>
);

const PrivacyAudienceSelector: React.FC<{ title: string; onBack: () => void; value: PrivacyAudience; onChange: (value: PrivacyAudience) => void; }> = ({ title, onBack, value, onChange }) => (
    <>
        <SettingsHeader title={title} onBack={onBack} />
        <SectionHeader title="Who can see my personal info" />
        <RadioButton label="Everyone" checked={value === 'everyone'} onChange={() => onChange('everyone')} />
        <RadioButton label="My Contacts" checked={value === 'my-contacts'} onChange={() => onChange('my-contacts')} />
        <RadioButton label="Nobody" checked={value === 'nobody'} onChange={() => onChange('nobody')} />
        <InfoText>Changes to your privacy settings won't affect existing messages.</InfoText>
    </>
);

const MediaAutoDownloadSelector: React.FC<{ title: string; onBack: () => void; value: MediaAutoDownload; onChange: (value: MediaAutoDownload) => void; }> = ({ title, onBack, value, onChange }) => (
    <>
        <SettingsHeader title={title} onBack={onBack} />
        <InfoText>Voice messages are always automatically downloaded for the best communication experience.</InfoText>
        <SectionHeader title="Media type" />
        <Checkbox label="Photos" checked={value.photos} onChange={checked => onChange({ ...value, photos: checked })} />
        <Checkbox label="Audio" checked={value.audio} onChange={checked => onChange({ ...value, audio: checked })} />
        <Checkbox label="Videos" checked={value.videos} onChange={checked => onChange({ ...value, videos: checked })} />
        <Checkbox label="Documents" checked={value.documents} onChange={checked => onChange({ ...value, documents: checked })} />
    </>
);


const Settings: React.FC<SettingsProps> = ({ onClose, chats, users, onUnblockUser }) => {
  const [activeView, setActiveView] = useState<View>('main');
  const [animationClass, setAnimationClass] = useState('animate-slide-in-left');
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [lastBackupTime, setLastBackupTime] = useState<string | null>(null);
  const [includeVideos, setIncludeVideos] = useState(false);
  
  const settingsContext = useContext(SettingsContext);
  const authContext = useContext(AuthContext);
  
  if (!settingsContext || !authContext) throw new Error("Context not found");
  
  const { settings, setSettings } = settingsContext;
  const { currentUser } = authContext;

  const handleClose = useCallback(() => {
    setAnimationClass('animate-slide-out-left');
    setTimeout(onClose, 300);
  }, [onClose]);

  const navigateTo = (view: View) => setActiveView(view);
  
  const getAutoDownloadSubtitle = (config: MediaAutoDownload) => {
      const enabled = Object.entries(config).filter(([,v]) => v).map(([k]) => k);
      if (enabled.length === 0) return 'No media';
      if (enabled.length === 4) return 'All media';
      return enabled.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(', ');
  }

  const handleBackup = useCallback(() => {
    if (!currentUser) return;

    setIsBackingUp(true);
    setTimeout(() => {
        try {
            const backupData = {
                backupDate: new Date().toISOString(),
                user: {
                    id: currentUser.id,
                    name: currentUser.name,
                    about: currentUser.systemInstruction,
                },
                settings,
                chats,
            };
            const dataStr = JSON.stringify(backupData, null, 2);
            const blob = new Blob([dataStr], {type: "application/json"});
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            link.download = `react-messenger-backup-${timestamp}.json`;
            link.href = url;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            setLastBackupTime(new Date().toLocaleString());
        } catch (error) {
            console.error("Backup failed:", error);
            alert("Backup failed. Please try again.");
        } finally {
            setIsBackingUp(false);
        }
    }, 2000); // Simulate network/processing delay
  }, [currentUser, settings, chats]);

  if (!currentUser) return null;

  const renderView = () => {
    switch (activeView) {
      case 'profile':
        return (
          <>
            <SettingsHeader title="Profile" onBack={() => navigateTo('main')} />
            <div className="p-6 text-center">
              <div className="relative inline-block mb-4">
                <img src={currentUser.avatarUrl} alt="Profile" className="w-40 h-40 rounded-full mx-auto" />
                 <button className="absolute bottom-2 right-2 bg-teal-green text-white p-3 rounded-full shadow-lg hover:bg-teal-green-dark" aria-label="Edit profile picture" onClick={() => alert('Feature coming soon!')}>
                    <PencilIcon className="w-5 h-5"/>
                </button>
              </div>
            </div>
            <div className="px-4 py-2">
                 <div className="mb-6">
                    <label className="text-sm text-teal-green-dark dark:text-teal-green">Name</label>
                    <div className="flex items-center justify-between mt-1">
                        <p className="text-light-text-primary dark:text-dark-text-primary">{currentUser.name}</p>
                        <button className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Edit name" onClick={() => alert('Feature coming soon!')}>
                            <PencilIcon className="w-5 h-5"/>
                        </button>
                    </div>
                 </div>
                 <div className="mb-6">
                    <label className="text-sm text-teal-green-dark dark:text-teal-green">About</label>
                     <div className="flex items-center justify-between mt-1">
                        <p className="text-light-text-secondary dark:text-dark-text-secondary">{currentUser.systemInstruction || 'Hey there! I am using React Messenger.'}</p>
                         <button className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Edit about status" onClick={() => alert('Feature coming soon!')}>
                            <PencilIcon className="w-5 h-5"/>
                        </button>
                    </div>
                 </div>
            </div>
          </>
        );
      case 'privacy':
        return (
          <>
            <SettingsHeader title="Privacy" onBack={() => navigateTo('main')} />
            <SectionHeader title="Who can see my personal info" />
            <SettingsListItem title="Last seen & online" subtitle={settings.privacy.lastSeen} onClick={() => navigateTo('privacy-last-seen')} />
            <SettingsListItem title="Profile photo" subtitle={settings.privacy.profilePhoto} onClick={() => navigateTo('privacy-profile-photo')} />
            <SettingsListItem title="About" subtitle={settings.privacy.about} onClick={() => navigateTo('privacy-about')} />
            <div className="border-t border-light-border dark:border-dark-border my-2"></div>
             <SettingsListItem title="Read receipts">
                <ToggleSwitch checked={settings.privacy.readReceipts} onChange={val => setSettings(s => ({ ...s, privacy: {...s.privacy, readReceipts: val} }))} />
             </SettingsListItem>
             <InfoText>If you turn off read receipts, you won't be able to see read receipts from other people. Read receipts are always sent for group chats.</InfoText>
             <div className="border-t border-light-border dark:border-dark-border my-2"></div>
             <SettingsListItem icon={<UserXIcon className="w-6 h-6" />} title="Blocked contacts" subtitle={`${currentUser.blockedUserIds?.length || 0}`} onClick={() => navigateTo('blocked')} />
             <SectionHeader title="Security" />
             <InfoText>Your messages are secured with Gemini API's standard security practices. This is a demo app and does not feature end-to-end encryption.</InfoText>
          </>
        );
      case 'privacy-last-seen':
          return <PrivacyAudienceSelector title="Last seen & online" onBack={() => navigateTo('privacy')} value={settings.privacy.lastSeen} onChange={val => setSettings(s => ({...s, privacy: {...s.privacy, lastSeen: val}}))} />
      case 'privacy-profile-photo':
          return <PrivacyAudienceSelector title="Profile photo" onBack={() => navigateTo('privacy')} value={settings.privacy.profilePhoto} onChange={val => setSettings(s => ({...s, privacy: {...s.privacy, profilePhoto: val}}))} />
      case 'privacy-about':
          return <PrivacyAudienceSelector title="About" onBack={() => navigateTo('privacy')} value={settings.privacy.about} onChange={val => setSettings(s => ({...s, privacy: {...s.privacy, about: val}}))} />
      case 'blocked':
        return (
            <>
                <SettingsHeader title="Blocked contacts" onBack={() => navigateTo('privacy')} />
                <InfoText>Blocked contacts will not be able to call you or send you messages. They will not see your profile info.</InfoText>
                <div className="border-t border-light-border dark:border-dark-border my-2"></div>
                {currentUser.blockedUserIds && currentUser.blockedUserIds.length > 0 ? (
                    currentUser.blockedUserIds.map(blockedId => {
                        const blockedUser = users[blockedId];
                        if (!blockedUser) return null;
                        return (
                            <div key={blockedId} className="flex items-center p-4 hover:bg-light-hover dark:hover:bg-dark-hover transition-colors">
                                <img src={blockedUser.avatarUrl} alt={blockedUser.name} className="w-12 h-12 rounded-full mr-4 object-cover" />
                                <div className="flex-1">
                                    <h3 className="text-base text-light-text-primary dark:text-dark-text-primary">{blockedUser.name}</h3>
                                </div>
                                <button onClick={() => { if(window.confirm(`Unblock ${blockedUser.name}?`)) onUnblockUser(blockedId) }} className="text-sm font-semibold text-light-icon dark:text-dark-icon hover:text-light-text-primary dark:hover:text-dark-text-primary px-3 py-1 border border-light-border dark:border-dark-border rounded-md">
                                    Unblock
                                </button>
                            </div>
                        )
                    })
                ) : (
                    <p className="p-8 text-center text-light-text-secondary dark:text-dark-text-secondary">You haven't blocked any contacts.</p>
                )}
            </>
        );
      case 'chats':
         return (
          <>
            <SettingsHeader title="Chats" onBack={() => navigateTo('main')} />
            <SectionHeader title="Display" />
            <SettingsListItem icon={<PaletteIcon className="w-6 h-6" />} title="Theme" subtitle={settings.theme.charAt(0).toUpperCase() + settings.theme.slice(1)} onClick={() => navigateTo('theme')} />
            <SettingsListItem icon={<WallpaperIcon className="w-6 h-6" />} title="Wallpaper" onClick={() => alert('Feature coming soon!')} />
            
            <SectionHeader title="Chat settings" />
            <SettingsListItem icon={<BackupIcon className="w-6 h-6" />} title="Chat backup" onClick={() => navigateTo('chat-backup')} />
          </>
        );
    case 'theme':
        return (
            <>
                <SettingsHeader title="Theme" onBack={() => navigateTo('chats')} />
                <RadioButton label="Light" checked={settings.theme === 'light'} onChange={() => setSettings(s => ({...s, theme: 'light'}))} />
                <RadioButton label="Dark" checked={settings.theme === 'dark'} onChange={() => setSettings(s => ({...s, theme: 'dark'}))} />
                <RadioButton label="System default" checked={settings.theme === 'system'} onChange={() => setSettings(s => ({...s, theme: 'system'}))} />
            </>
        );
    case 'chat-backup':
        return (
          <>
            <SettingsHeader title="Chat Backup" onBack={() => navigateTo('chats')} />
            <div className="p-4 border-b border-light-border dark:border-dark-border">
                <p className="font-semibold text-light-text-primary dark:text-dark-text-primary">Last Backup</p>
                <p className="mt-2 text-light-text-primary dark:text-dark-text-primary">{lastBackupTime ? `Last backup: ${lastBackupTime}` : 'Your chats are not currently backed up.'}</p>
                <p className="text-sm mt-1 text-light-text-secondary dark:text-dark-text-secondary">{lastBackupTime ? 'Your local device' : 'Tap BACK UP to create a local backup.'}</p>

                <button 
                  onClick={handleBackup} 
                  disabled={isBackingUp}
                  className="w-full mt-4 bg-teal-green hover:bg-teal-green-dark text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center disabled:bg-gray-500 disabled:cursor-not-allowed"
                >
                  {isBackingUp ? <><Spinner className="mr-2" /> Backing up...</> : 'BACK UP'}
                </button>
            </div>
            <div className="px-4">
                <SectionHeader title="Backup Settings" />
                <SettingsListItem title="End-to-end encrypted backup">
                    <ToggleSwitch checked={false} onChange={() => {}} disabled={true} />
                </SettingsListItem>
                <InfoText>End-to-end encrypted backups are not available in this demo application.</InfoText>

                <SettingsListItem title="Backup to Google Drive" subtitle="Not connected" onClick={() => alert("Feature not available in demo.")} />

                <SettingsListItem title="Backup frequency" subtitle="Off" />

                <SettingsListItem title="Include videos">
                    <ToggleSwitch checked={includeVideos} onChange={setIncludeVideos} />
                </SettingsListItem>
                <InfoText>Note: Including videos will significantly increase the backup file size. Videos are not actually included in this demo backup.</InfoText>
            </div>
          </>
        );
    case 'notifications':
         return (
          <>
            <SettingsHeader title="Notifications" onBack={() => navigateTo('main')} />
            <SectionHeader title="Messages" />
             <SettingsListItem title="Notification tone" subtitle="Default" onClick={() => alert('Sound selection coming soon!')}/>
             <SettingsListItem title="Vibration">
                 <ToggleSwitch checked={settings.notifications.vibration} onChange={val => setSettings(s => ({...s, notifications: {...s.notifications, vibration: val}}))} />
             </SettingsListItem>
          </>
        );
    case 'storage':
         return (
          <>
            <SettingsHeader title="Storage and data" onBack={() => navigateTo('main')} />
            <SettingsListItem icon={<DataUsageIcon className="w-6 h-6" />} title="Network usage" subtitle="0 KB sent • 0 KB received" onClick={() => alert('Feature coming soon!')} />
            <SectionHeader title="Media auto-download" />
            <InfoText>Voice messages are always automatically downloaded.</InfoText>
            <SettingsListItem title="When using mobile data" subtitle={getAutoDownloadSubtitle(settings.storage.mobileData)} onClick={() => navigateTo('storage-mobile')} />
            <SettingsListItem title="When connected on Wi-Fi" subtitle={getAutoDownloadSubtitle(settings.storage.wifi)} onClick={() => navigateTo('storage-wifi')} />
          </>
        );
    case 'storage-mobile':
        return <MediaAutoDownloadSelector title="Using mobile data" onBack={() => navigateTo('storage')} value={settings.storage.mobileData} onChange={val => setSettings(s => ({...s, storage: {...s.storage, mobileData: val}}))} />
    case 'storage-wifi':
        return <MediaAutoDownloadSelector title="Using Wi-Fi" onBack={() => navigateTo('storage')} value={settings.storage.wifi} onChange={val => setSettings(s => ({...s, storage: {...s.storage, wifi: val}}))} />
    case 'help':
        return (
          <>
            <SettingsHeader title="Help" onBack={() => navigateTo('main')} />
            <SettingsListItem icon={<HelpIcon className="w-6 h-6" />} title="Help Center" onClick={() => navigateTo('help-center')} />
            <SettingsListItem icon={<UserIcon className="w-6 h-6" />} title="Contact us" onClick={() => navigateTo('contact-us')} />
            <SettingsListItem icon={<LockIcon className="w-6 h-6" />} title="Privacy Policy" onClick={() => navigateTo('privacy-policy')} />
            <SettingsListItem icon={<InfoIcon className="w-6 h-6" />} title="App info" onClick={() => navigateTo('app-info')} />
          </>
        );
    case 'help-center':
        return (
          <>
            <SettingsHeader title="Help Center" onBack={() => navigateTo('help')} />
            <div className="p-4 space-y-4">
              <div>
                <h3 className="font-semibold mb-2">How does the AI work?</h3>
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Each contact is an AI persona powered by Google's Gemini API. They have unique personalities defined by a system instruction. Your conversations are with this AI.</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Is my data saved?</h3>
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">This is a demo application. Your chats and user profile are only stored in your browser session and will be lost when you close the tab. No data is sent to a server, other than your messages to the Gemini API for generating responses.</p>
              </div>
               <div>
                <h3 className="font-semibold mb-2">Can I chat with real people?</h3>
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Not in this demo. All "contacts" are AI assistants designed to showcase the capabilities of the Gemini API in a chat application context.</p>
              </div>
            </div>
          </>
        );
      case 'contact-us':
        return (
          <>
            <SettingsHeader title="Contact us" onBack={() => navigateTo('help')} />
            <div className="p-4 space-y-4 text-light-text-primary dark:text-dark-text-primary">
                <p className="text-light-text-secondary dark:text-dark-text-secondary">For questions or feedback about this demo application, please reach out to the developer.</p>
                <p>This is a portfolio project and not a real messaging service. Support is not available.</p>
            </div>
          </>
        );
      case 'privacy-policy':
        return (
          <>
            <SettingsHeader title="Privacy Policy" onBack={() => navigateTo('help')} />
            <div className="p-6 prose prose-sm dark:prose-invert max-w-none text-light-text-primary dark:text-dark-text-primary">
              <style>{`.prose { color: inherit; } .prose h3 { color: inherit; } .prose ul > li::before { background-color: #8696a0; }`}</style>
              <p className="text-light-text-secondary dark:text-dark-text-secondary">Last updated: July 24, 2024</p>
              <p>This Privacy Policy describes Our policies and procedures on the collection, use and disclosure of Your information when You use the Service and tells You about Your privacy rights and how the law protects You.</p>
              
              <h3 className="font-semibold mt-4 mb-2">Information We Collect</h3>
              <p>This is a demonstration application. We do not collect or store any personal information, except for what is necessary for the application to function during your session. This includes:</p>
              <ul>
                <li>Your created user profile (name, about text), which is stored only in your browser.</li>
                <li>Your chat messages, which are sent to the Google Gemini API to generate responses. These are subject to Google's Privacy Policy.</li>
              </ul>
              
              <h3 className="font-semibold mt-4 mb-2">How We Use Your Information</h3>
              <p>The information sent to the Gemini API is used solely to provide the AI-powered chat functionality of this demo application. We do not use it for any other purpose.</p>
              
              <h3 className="font-semibold mt-4 mb-2">Data Storage</h3>
              <p>All application data, including your profile and chat history, is stored locally in your web browser's state and is deleted when you close the application tab.</p>

              <h3 className="font-semibold mt-4 mb-2">Changes to this Privacy Policy</h3>
              <p>We may update Our Privacy Policy from time to time. We will notify You of any changes by posting the new Privacy Policy on this page.</p>
            </div>
          </>
        );
      case 'app-info':
        return (
          <>
            <SettingsHeader title="App info" onBack={() => navigateTo('help')} />
            <div className="p-6 text-center">
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-24 h-24 mx-auto mb-6 text-teal-green" fill="currentColor">
                    <path d="M20.5 3.5c-2.4 0-4.6.9-6.3 2.6-1.7-1.7-3.9-2.6-6.3-2.6-4.9 0-8.9 4-8.9 8.9 0 5.4 9.3 11.1 14.2 11.1s10.2-5.7 10.2-11.1c0-4.9-4-8.9-8.9-8.9zm-1.1 16.3c-2.4 0-4.4-1.6-5.1-3.7h-1.2c-.7 2.1-2.7 3.7-5.1 3.7-3.1 0-5.6-2.5-5.6-5.6s2.5-5.6 5.6-5.6c1.9 0 3.6 1 4.6 2.5.4.6.9 1.2 1.5 1.7.6-.5 1.1-1.1 1.5-1.7 1-1.5 2.7-2.5 4.6-2.5 3.1 0 5.6 2.5 5.6 5.6s-2.5 5.6-5.6 5.6z" />
                </svg>
                <h2 className="text-2xl font-semibold mb-2 text-light-text-primary dark:text-dark-text-primary">React Messenger</h2>
                <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Version 1.0.0 (Demo)</p>
                <p className="text-xs mt-4 text-light-text-secondary dark:text-dark-text-secondary">Powered by Google Gemini</p>
            </div>
          </>
        );
      default: // 'main'
        return (
            <>
                <header className="flex items-center p-4 h-[60px] bg-light-bg-header dark:bg-dark-bg-header text-light-text-primary dark:text-dark-text-primary sticky top-0 z-10 shadow-sm">
                    <button onClick={handleClose} className="p-2 -ml-2 mr-4 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Close settings">
                      <ArrowLeftIcon className="w-6 h-6" />
                    </button>
                    <h2 className="text-xl font-semibold">Settings</h2>
                </header>
                <div className="p-4 flex items-center cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover" onClick={() => navigateTo('profile')}>
                    <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-16 h-16 rounded-full mr-4" />
                    <div>
                        <h3 className="text-lg font-semibold">{currentUser.name}</h3>
                        <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">{currentUser.systemInstruction || 'Hey there!'}</p>
                    </div>
                </div>
                <div className="border-t border-light-border dark:border-dark-border my-2"></div>
                <SettingsListItem icon={<KeyIcon className="w-6 h-6" />} title="Account" subtitle="Privacy, security" onClick={() => navigateTo('privacy')} />
                <SettingsListItem icon={<ChatBubbleIcon className="w-6 h-6" />} title="Chats" subtitle="Theme, wallpapers, chat history" onClick={() => navigateTo('chats')} />
                <SettingsListItem icon={<BellIcon className="w-6 h-6" />} title="Notifications" subtitle="Message tones" onClick={() => navigateTo('notifications')} />
                <SettingsListItem icon={<DataUsageIcon className="w-6 h-6" />} title="Storage and data" subtitle="Network usage, auto-download" onClick={() => navigateTo('storage')} />
                <SettingsListItem icon={<HelpIcon className="w-6 h-6" />} title="Help" subtitle="Help center, contact us, privacy policy" onClick={() => navigateTo('help')} />
                <div className="border-t border-light-border dark:border-dark-border my-2"></div>
                <SettingsListItem icon={<LogoutIcon className="w-6 h-6" />} title="Logout" onClick={() => window.location.reload()} />
            </>
        );
    }
  };

  return (
    <div
      className={`absolute inset-0 bg-light-bg dark:bg-dark-bg flex flex-col w-full h-full z-20 ${animationClass}`}
    >
      <div className="flex-1 overflow-y-auto">
        {renderView()}
      </div>
    </div>
  );
};

export default Settings;