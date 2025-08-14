import React, { useState, useCallback, useContext } from 'react';
import { users, CURRENT_USER_ID } from '../constants';
import { SettingsContext } from '../contexts/SettingsContext';
import { Theme } from '../types';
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

type View = 'main' | 'profile' | 'privacy' | 'theme' | 'chats' | 'notifications' | 'storage' | 'help' | 'storage-mobile' | 'storage-wifi' | 'privacy-last-seen' | 'privacy-profile-photo' | 'privacy-about';
type PrivacyAudience = 'everyone' | 'my-contacts' | 'nobody';
type MediaAutoDownload = { photos: boolean; audio: boolean; videos: boolean; documents: boolean; };

interface SettingsProps {
  onClose: () => void;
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

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; }> = ({ checked, onChange }) => (
    <button onClick={() => onChange(!checked)} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${checked ? 'bg-teal-green' : 'bg-gray-300 dark:bg-gray-600'}`}>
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


const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  const [activeView, setActiveView] = useState<View>('main');
  const [animationClass, setAnimationClass] = useState('animate-slide-in-left');
  const currentUser = users[CURRENT_USER_ID];
  const settingsContext = useContext(SettingsContext);

  if (!settingsContext) throw new Error("SettingsContext not found");
  const { settings, setSettings } = settingsContext;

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
                        <p className="text-light-text-primary dark:text-dark-text-primary">You</p>
                        <button className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Edit name" onClick={() => alert('Feature coming soon!')}>
                            <PencilIcon className="w-5 h-5"/>
                        </button>
                    </div>
                 </div>
                 <div className="mb-6">
                    <label className="text-sm text-teal-green-dark dark:text-teal-green">About</label>
                     <div className="flex items-center justify-between mt-1">
                        <p className="text-light-text-secondary dark:text-dark-text-secondary">Hey there! I am using React Messenger.</p>
                         <button className="text-light-icon dark:text-dark-icon p-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Edit about status" onClick={() => alert('Feature coming soon!')}>
                            <PencilIcon className="w-5 h-5"/>
                        </button>
                    </div>
                 </div>
                 <div>
                    <label className="text-sm text-teal-green-dark dark:text-teal-green">Phone</label>
                    <p className="text-light-text-primary dark:text-dark-text-primary mt-1">+1 234 567 8900</p>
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

      case 'chats':
         return (
          <>
            <SettingsHeader title="Chats" onBack={() => navigateTo('main')} />
            <SectionHeader title="Display" />
            <SettingsListItem icon={<PaletteIcon className="w-6 h-6" />} title="Theme" subtitle={settings.theme.charAt(0).toUpperCase() + settings.theme.slice(1)} onClick={() => navigateTo('theme')} />
            <SettingsListItem icon={<WallpaperIcon className="w-6 h-6" />} title="Wallpaper" onClick={() => alert('Feature coming soon!')} />
            
            <SectionHeader title="Chat settings" />
            <SettingsListItem icon={<ChatBubbleIcon className="w-6 h-6" />} title="Chat backup" onClick={() => alert('Feature coming soon!')} />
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
            <SettingsListItem icon={<HelpIcon className="w-6 h-6" />} title="FAQ" onClick={() => alert('Feature coming soon!')} />
            <SettingsListItem icon={<UserIcon className="w-6 h-6" />} title="Contact support" onClick={() => alert('Feature coming soon!')} />
            <SettingsListItem icon={<LockIcon className="w-6 h-6" />} title="Privacy Policy" onClick={() => alert('Feature coming soon!')} />
          </>
        );
      default: // main view
        return (
          <>
            <SettingsHeader title="Settings" onBack={handleClose} />
            <div onClick={() => navigateTo('profile')} className="flex items-center p-4 cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover transition-colors border-b border-light-border dark:border-dark-border">
                <img src={currentUser.avatarUrl} alt="Profile" className="w-16 h-16 rounded-full mr-4" />
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-light-text-primary dark:text-dark-text-primary">{currentUser.name}</h3>
                    <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">Hey there! I am using React Messenger.</p>
                </div>
            </div>
            <SettingsListItem icon={<KeyIcon className="w-6 h-6" />} title="Privacy" subtitle="Control who sees your info" onClick={() => navigateTo('privacy')} />
            <SettingsListItem icon={<ChatBubbleIcon className="w-6 h-6" />} title="Chats" subtitle="Theme, wallpapers, chat history" onClick={() => navigateTo('chats')} />
            <SettingsListItem icon={<BellIcon className="w-6 h-6" />} title="Notifications" subtitle="Message tones, vibration" onClick={() => navigateTo('notifications')} />
            <SettingsListItem icon={<DataUsageIcon className="w-6 h-6" />} title="Storage and data" subtitle="Network usage, auto-download" onClick={() => navigateTo('storage')} />
            <SettingsListItem icon={<HelpIcon className="w-6 h-6" />} title="Help" subtitle="Help center, contact us, privacy policy" onClick={() => navigateTo('help')} />
            <SettingsListItem icon={<LogoutIcon className="w-6 h-6 text-red-500" />} title="Logout" onClick={() => alert('Logged out!')} />
            <div className="text-center p-4 text-sm text-light-text-secondary dark:text-dark-text-secondary">
                <p>React Messenger Demo v2.0</p>
            </div>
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
