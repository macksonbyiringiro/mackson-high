
import React, { useState, useContext } from 'react';
import { Chat, Message, MessageStatus, User } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import { getGeminiResponseStream } from '../services/geminiService';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

interface ChatWindowProps {
  chat: Chat;
  onUpdateChat: (updatedChat: Chat) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chat, onUpdateChat }) => {
  const [messages, setMessages] = useState<Message[]>(chat.messages);
  const [isTyping, setIsTyping] = useState(false);
  const authContext = useContext(AuthContext);
  const currentUserId = authContext?.currentUserId;

  const otherUser = chat.participants.find(p => p.id !== currentUserId) as User;

  const handleSendMessage = async (text: string) => {
    if (!currentUserId) return;

    const newUserMessage: Message = {
      id: `msg-${Date.now()}`,
      text,
      timestamp: Date.now(),
      senderId: currentUserId,
      status: MessageStatus.SENT,
    };

    const aiResponseId = `msg-${Date.now() + 1}`;
    const aiPlaceholderMessage: Message = {
      id: aiResponseId,
      text: '',
      timestamp: Date.now(),
      senderId: otherUser.id,
      status: MessageStatus.DELIVERED,
    };

    setMessages(prev => [...prev, newUserMessage, aiPlaceholderMessage]);
    setIsTyping(true);

    let finalMessages: Message[] = [];

    try {
      await getGeminiResponseStream(
        text,
        otherUser.systemInstruction,
        (chunkText) => {
          setMessages(prev =>
            prev.map(m => {
              if (m.id === newUserMessage.id && m.status === MessageStatus.SENT) {
                return { ...m, status: MessageStatus.DELIVERED };
              }
              if (m.id === aiResponseId) {
                return { ...m, text: chunkText };
              }
              return m;
            })
          );
        }
      );
    } catch (error) {
      console.error("Failed to get Gemini response:", error);
      setMessages(prev =>
        prev.map(m =>
          m.id === aiResponseId ? { ...m, text: "Sorry, I'm having trouble connecting right now." } : m
        )
      );
    } finally {
      setIsTyping(false);
      setMessages(prev => {
        finalMessages = prev.map(m =>
          m.id === newUserMessage.id ? { ...m, status: MessageStatus.READ } : m
        );
        onUpdateChat({ ...chat, messages: finalMessages });
        return finalMessages;
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-repeat bg-center" style={{ backgroundImage: "url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')" }}>
       <div className="flex-1 flex flex-col h-full bg-light-bg/90 dark:bg-dark-bg/95">
        <ChatHeader user={otherUser} isTyping={isTyping} />
        <MessageList messages={messages} isTyping={isTyping} typingUser={otherUser} />
        <MessageInput onSendMessage={handleSendMessage} />
       </div>
    </div>
  );
};

export default ChatWindow;