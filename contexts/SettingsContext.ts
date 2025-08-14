import { createContext } from 'react';
import { Theme } from '../types';

type PrivacyAudience = 'everyone' | 'my-contacts' | 'nobody';
type MediaAutoDownload = {
    photos: boolean;
    audio: boolean;
    videos: boolean;
    documents: boolean;
}

export interface Settings {
    theme: Theme;
    privacy: {
        lastSeen: PrivacyAudience;
        profilePhoto: PrivacyAudience;
        about: PrivacyAudience;
        readReceipts: boolean;
    };
    notifications: {
        vibration: boolean;
    };
    storage: {
        mobileData: MediaAutoDownload;
        wifi: MediaAutoDownload;
    }
}

export const defaultSettings: Settings = {
    theme: 'system',
    privacy: {
        lastSeen: 'everyone',
        profilePhoto: 'everyone',
        about: 'everyone',
        readReceipts: true,
    },
    notifications: {
        vibration: true,
    },
    storage: {
        mobileData: {
            photos: true,
            audio: false,
            videos: false,
            documents: false,
        },
        wifi: {
            photos: true,
            audio: true,
            videos: true,
            documents: true,
        }
    }
};

export const SettingsContext = createContext<{
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
} | null>(null);
