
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
  onStartCall: (user: User) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chat, onUpdateChat, onStartCall }) => {
  const [messages, setMessages] = useState<Message[]>(chat.messages);
  const [isTyping, setIsTyping] = useState(false);
  const authContext = useContext(AuthContext);
  const currentUserId = authContext?.currentUserId;

  const otherUser = chat.participants.find(p => p.id !== currentUserId) as User;

  const handleSendMessage = async (messageData: {
      text: string;
      imageFile: File | null;
      audio: { base64: string; mimeType: string; duration: number; } | null;
  }) => {
    if (!currentUserId) return;
    const { text, imageFile, audio } = messageData;

    if (!text && !imageFile && !audio) return;

    const imageContent = imageFile ? await new Promise<{base64: string, mimeType: string}>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve({ base64: base64String, mimeType: imageFile.type });
        };
        reader.onerror = error => reject(error);
        reader.readAsDataURL(imageFile);
    }) : undefined;


    const newUserMessage: Message = {
      id: `msg-${Date.now()}`,
      text,
      timestamp: Date.now(),
      senderId: currentUserId,
      status: MessageStatus.SENT,
      image: imageContent,
      audio: audio || undefined,
    };

    const currentMessages = [...messages, newUserMessage];
    setMessages(currentMessages);

    // Only trigger AI response for text/image messages
    if (text || imageFile) {
      const aiResponseId = `msg-${Date.now() + 1}`;
      const aiPlaceholderMessage: Message = {
        id: aiResponseId,
        text: '',
        timestamp: Date.now(),
        senderId: otherUser.id,
        status: MessageStatus.DELIVERED,
      };

      setMessages(prev => [...prev, aiPlaceholderMessage]);
      setIsTyping(true);

      try {
        await getGeminiResponseStream(
          text,
          imageContent || null,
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
          const finalMessages = prev.map(m =>
            m.id === newUserMessage.id ? { ...m, status: MessageStatus.READ } : m
          );
          onUpdateChat({ ...chat, messages: finalMessages });
          return finalMessages;
        });
      }
    } else {
        // For audio-only messages, just update chat state
        onUpdateChat({ ...chat, messages: currentMessages });
    }
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    if (!currentUserId) return;

    const newMessages = messages.map(msg => {
      if (msg.id === messageId) {
        const newMsg = { ...msg, reactions: { ...(msg.reactions || {}) } };
        
        let existingReactionEmoji: string | null = null;
        for (const e in newMsg.reactions) {
          if (newMsg.reactions[e].includes(currentUserId)) {
            existingReactionEmoji = e;
            break;
          }
        }
        
        if (existingReactionEmoji) {
          newMsg.reactions[existingReactionEmoji] = newMsg.reactions[existingReactionEmoji].filter(id => id !== currentUserId);
          if (newMsg.reactions[existingReactionEmoji].length === 0) {
            delete newMsg.reactions[existingReactionEmoji];
          }
        }
        
        if (existingReactionEmoji !== emoji) {
          if (!newMsg.reactions[emoji]) {
            newMsg.reactions[emoji] = [];
          }
          newMsg.reactions[emoji].push(currentUserId);
        }

        return newMsg;
      }
      return msg;
    });

    setMessages(newMessages);
    onUpdateChat({ ...chat, messages: newMessages });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-repeat bg-center" style={{ backgroundImage: "url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')" }}>
       <div className="flex-1 flex flex-col h-full bg-light-bg/90 dark:bg-dark-bg/95">
        <ChatHeader user={otherUser} isTyping={isTyping} onStartCall={onStartCall} />
        <MessageList messages={messages} isTyping={isTyping} otherUser={otherUser} onToggleReaction={handleToggleReaction} />
        <MessageInput onSendMessage={handleSendMessage} />
       </div>
    </div>
  );
};

export default ChatWindow;