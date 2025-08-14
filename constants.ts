
import { User, Chat, MessageStatus } from './types';

const DEMO_USER_ID = 'me';

export const initialUsers: { [id: string]: User } = {
  [DEMO_USER_ID]: {
    id: DEMO_USER_ID,
    name: 'Demo User',
    avatarUrl: `https://picsum.photos/seed/me/200/200`,
    systemInstruction: '',
    blockedUserIds: [],
  },
  'user-1': {
    id: 'user-1',
    name: 'Alex',
    avatarUrl: `https://picsum.photos/seed/alex/200/200`,
    systemInstruction: 'You are Alex, a friendly and knowledgeable colleague who loves talking about technology and startups. Keep your responses encouraging and insightful.',
    blockedUserIds: [],
  },
  'user-2': {
    id: 'user-2',
    name: 'Sarah',
    avatarUrl: `https://picsum.photos/seed/sarah/200/200`,
    systemInstruction: 'You are Sarah, a creative designer with a passion for art and travel. Your tone is artistic, and you often use metaphors related to painting or photography.',
    blockedUserIds: [],
  },
  'user-3': {
    id: 'user-3',
    name: 'Mike',
    avatarUrl: `https://picsum.photos/seed/mike/200/200`,
    systemInstruction: 'You are Mike, a fitness coach who is direct and motivational. You give practical advice and always end with a word of encouragement. You use emojis like 💪 and 🔥.',
    blockedUserIds: [],
  },
  'user-4': {
    id: 'user-4',
    name: 'Emily',
    avatarUrl: `https://picsum.photos/seed/emily/200/200`,
    systemInstruction: 'You are Emily, a witty and humorous friend who loves telling jokes and funny stories. Your responses should be light-hearted and aim to make the user laugh.',
    blockedUserIds: [],
  }
};

export const initialChats: Chat[] = [
   {
    id: 'group-1',
    name: 'Tech Enthusiasts',
    isGroup: true,
    iconUrl: `https://picsum.photos/seed/group-tech/200/200`,
    participants: [initialUsers[DEMO_USER_ID], initialUsers['user-1'], initialUsers['user-2']],
    messages: [
        { id: 'g-msg-1', text: 'Welcome to the tech group! What are we building today?', senderId: 'user-1', timestamp: Date.now() - 1000 * 60 * 10, status: MessageStatus.READ },
        { id: 'g-msg-2', text: 'I was thinking we could brainstorm some ideas for a new design tool. @Alex what do you think about a collaborative whiteboard?', senderId: DEMO_USER_ID, timestamp: Date.now() - 1000 * 60 * 5, status: MessageStatus.READ },
    ]
  },
  {
    id: 'chat-1',
    participants: [initialUsers[DEMO_USER_ID], initialUsers['user-1']],
    messages: [
      { id: 'msg-1-1', text: 'Hey Alex, got a minute to chat about the new project?', senderId: DEMO_USER_ID, timestamp: Date.now() - 1000 * 60 * 5, status: MessageStatus.READ },
      { id: 'msg-1-2', text: 'Sure! I was just looking at the specs. It looks exciting!', senderId: 'user-1', timestamp: Date.now() - 1000 * 60 * 4, status: MessageStatus.READ, reactions: { '👍': [DEMO_USER_ID] } },
    ]
  },
  {
    id: 'chat-2',
    participants: [initialUsers[DEMO_USER_ID], initialUsers['user-2']],
    messages: [
      { id: 'msg-2-1', text: 'Your latest designs are amazing!', senderId: DEMO_USER_ID, timestamp: Date.now() - 1000 * 60 * 60 * 2, status: MessageStatus.READ },
      { id: 'msg-2-2', text: 'Thank you! I was trying to paint a picture with the color palette.', senderId: 'user-2', timestamp: Date.now() - 1000 * 60 * 60 * 1, status: MessageStatus.READ },
    ]
  },
    {
    id: 'chat-3',
    participants: [initialUsers[DEMO_USER_ID], initialUsers['user-3']],
    messages: [
      { id: 'msg-3-1', text: 'Need some workout motivation for today!', senderId: DEMO_USER_ID, timestamp: Date.now() - 1000 * 60 * 60 * 24 * 2, status: MessageStatus.READ },
    ]
  },
  {
    id: 'chat-4',
    participants: [initialUsers[DEMO_USER_ID], initialUsers['user-4']],
    messages: [
      { id: 'msg-4-1', text: 'Tell me a joke!', senderId: DEMO_USER_ID, timestamp: Date.now() - 1000 * 60 * 30, status: MessageStatus.READ },
      { id: 'msg-4-2', text: 'Why don\'t scientists trust atoms? Because they make up everything!', senderId: 'user-4', timestamp: Date.now() - 1000 * 60 * 29, status: MessageStatus.READ },
    ]
  }
];
