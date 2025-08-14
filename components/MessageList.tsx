
import React, { useEffect, useRef, useContext } from 'react';
import { Message, User, Chat } from '../types';
import MessageBubble from './MessageBubble';
import { AuthContext } from '../contexts/AuthContext';

interface MessageListProps {
  messages: Message[];
  chat: Chat;
  isTyping: boolean;
  onToggleReaction: (messageId: string, emoji: string) => void;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1 p-2">
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
    </div>
);


const MessageList: React.FC<MessageListProps> = ({ messages, chat, isTyping, onToggleReaction }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const { currentUserId } = useContext(AuthContext);
  
  const otherUser = !chat.isGroup ? chat.participants.find(p => p.id !== currentUserId) : null;
  const typingUser = chat.participants.find(p => p.id !== currentUserId); // Simplification for demo

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex-1 p-4 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-2">
        {messages.map(message => {
           const sender = chat.participants.find(p => p.id === message.senderId);
           return <MessageBubble key={message.id} message={message} sender={sender} isGroup={!!chat.isGroup} onToggleReaction={onToggleReaction} />
        })}
        {isTyping && typingUser && (
           <div className="flex items-end">
            <img src={typingUser.avatarUrl} alt={typingUser.name} className="w-8 h-8 rounded-full mr-2" />
            <div className="bg-light-message-in dark:bg-dark-message-in rounded-lg p-2 max-w-xs lg:max-w-md">
                <TypingIndicator />
            </div>
           </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>
    </div>
  );
};

export default MessageList;
