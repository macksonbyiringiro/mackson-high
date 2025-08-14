
import React, { useState, useContext, useCallback } from 'react';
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
  onOpenGroupInfo: () => void;
  onBlockUser: (userId: string) => void;
  onUnblockUser: (userId: string) => void;
  onReportUser: (userId: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chat, onUpdateChat, onStartCall, onOpenGroupInfo, onBlockUser, onUnblockUser, onReportUser }) => {
  const [messages, setMessages] = useState<Message[]>(chat.messages);
  const [isTyping, setIsTyping] = useState(false);
  const authContext = useContext(AuthContext);
  const currentUser = authContext?.currentUser;

  const otherUser = !chat.isGroup ? chat.participants.find(p => p.id !== currentUser?.id) as User : null;

  const isBlockedByMe = currentUser?.blockedUserIds?.includes(otherUser?.id || '');
  const isBlockedByOther = otherUser?.blockedUserIds?.includes(currentUser?.id || '');

  const triggerAIResponse = useCallback(async (
      userMessage: Message, 
      aiUser: User, 
      imageContent: {base64: string, mimeType: string} | undefined
    ) => {
        const aiResponseId = `msg-${Date.now() + 1}`;
        const aiPlaceholderMessage: Message = {
            id: aiResponseId,
            text: '',
            timestamp: Date.now(),
            senderId: aiUser.id,
            status: MessageStatus.DELIVERED,
        };

        setMessages(prev => [...prev, aiPlaceholderMessage]);
        setIsTyping(true);

        try {
            await getGeminiResponseStream(
            userMessage.text,
            imageContent || null,
            aiUser.systemInstruction,
            (chunkText) => {
                setMessages(prev =>
                prev.map(m => {
                    if (m.id === userMessage.id && m.status === MessageStatus.SENT) {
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
                m.id === userMessage.id ? { ...m, status: MessageStatus.READ } : m
            );
            onUpdateChat({ ...chat, messages: finalMessages });
            return finalMessages;
            });
        }
  }, [chat, onUpdateChat]);

  const handleSendMessage = async (messageData: {
      text: string;
      imageFile: File | null;
      audio: { base64: string; mimeType: string; duration: number; } | null;
  }) => {
    if (!currentUser || isBlockedByMe || isBlockedByOther) return;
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
      senderId: currentUser.id,
      status: MessageStatus.SENT,
      image: imageContent,
      audio: audio || undefined,
    };

    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);

    // AI response logic
    if (text || imageFile) {
        if (chat.isGroup) {
            const mentionRegex = /@(\w+)/;
            const match = text.match(mentionRegex);
            const mentionedUser = match ? chat.participants.find(p => p.name.toLowerCase() === match[1].toLowerCase() && p.id !== currentUser.id) : null;

            if (mentionedUser) {
                triggerAIResponse(newUserMessage, mentionedUser, imageContent);
            } else {
                onUpdateChat({ ...chat, messages: updatedMessages });
            }
        } else if(otherUser) {
            triggerAIResponse(newUserMessage, otherUser, imageContent);
        }
    } else {
        // For audio-only messages, just update chat state
        onUpdateChat({ ...chat, messages: updatedMessages });
    }
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    if (!currentUser || isBlockedByMe || isBlockedByOther) return;

    const newMessages = messages.map(msg => {
      if (msg.id === messageId) {
        const newMsg = { ...msg, reactions: { ...(msg.reactions || {}) } };
        
        let existingReactionEmoji: string | null = null;
        for (const e in newMsg.reactions) {
          if (newMsg.reactions[e].includes(currentUser.id)) {
            existingReactionEmoji = e;
            break;
          }
        }
        
        if (existingReactionEmoji) {
          newMsg.reactions[existingReactionEmoji] = newMsg.reactions[existingReactionEmoji].filter(id => id !== currentUser.id);
          if (newMsg.reactions[existingReactionEmoji].length === 0) {
            delete newMsg.reactions[existingReactionEmoji];
          }
        }
        
        if (existingReactionEmoji !== emoji) {
          if (!newMsg.reactions[emoji]) {
            newMsg.reactions[emoji] = [];
          }
          newMsg.reactions[emoji].push(currentUser.id);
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
        <ChatHeader 
            chat={chat} 
            otherUser={otherUser} 
            isTyping={isTyping} 
            onStartCall={onStartCall} 
            onOpenGroupInfo={onOpenGroupInfo}
            onBlockUser={() => otherUser && onBlockUser(otherUser.id)}
            onUnblockUser={() => otherUser && onUnblockUser(otherUser.id)}
            onReportUser={() => otherUser && onReportUser(otherUser.id)}
        />
        <MessageList messages={messages} chat={chat} isTyping={isTyping} onToggleReaction={handleToggleReaction} />
        
        {isBlockedByMe && otherUser ? (
          <div className="p-4 text-center bg-light-bg-header dark:bg-dark-bg-search text-sm text-light-text-secondary dark:text-dark-text-secondary">
              You've blocked {otherUser.name}. 
              <button onClick={() => onUnblockUser(otherUser.id)} className="ml-2 text-teal-green font-semibold hover:underline">Unblock</button>
          </div>
        ) : isBlockedByOther ? (
            <div className="p-4 text-center bg-light-bg-header dark:bg-dark-bg-search text-sm text-light-text-secondary dark:text-dark-text-secondary">
                You can't reply to this conversation.
            </div>
        ) : (
            <MessageInput onSendMessage={handleSendMessage} />
        )}
       </div>
    </div>
  );
};

export default ChatWindow;
