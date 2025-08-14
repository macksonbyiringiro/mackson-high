
import React, { useEffect, useRef } from 'react';
import { Message, User } from '../types';
import MessageBubble from './MessageBubble';

interface MessageListProps {
  messages: Message[];
  isTyping: boolean;
  otherUser: User;
  onToggleReaction: (messageId: string, emoji: string) => void;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1 p-2">
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
    </div>
);


const MessageList: React.FC<MessageListProps> = ({ messages, isTyping, otherUser, onToggleReaction }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex-1 p-4 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-2">
        {messages.map(message => (
          <MessageBubble key={message.id} message={message} onToggleReaction={onToggleReaction} otherUser={otherUser} />
        ))}
        {isTyping && (
           <div className="flex items-end">
            <img src={otherUser.avatarUrl} alt={otherUser.name} className="w-8 h-8 rounded-full mr-2" />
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