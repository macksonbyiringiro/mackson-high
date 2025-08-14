
export type Theme = 'light' | 'dark' | 'system';

export enum MessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
}

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
  systemInstruction: string;
  blockedUserIds?: string[];
}

export interface Message {
  id:string;
  text: string;
  timestamp: number;
  senderId: string;
  status: MessageStatus;
  image?: {
    base64: string;
    mimeType: string;
  };
  audio?: {
    base64: string;
    mimeType: string;
    duration: number; // in seconds
  };
  reactions?: { [emoji: string]: string[] };
}

export interface Chat {
  id: string;
  participants: User[];
  messages: Message[];
  name?: string; // For group chats
  iconUrl?: string; // For group chats
  isGroup?: boolean; // To identify group chats
}

export interface Report {
  reporterId: string;
  reportedId: string;
  reason: string;
  timestamp: number;
}
