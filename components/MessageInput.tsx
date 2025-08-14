
import React, { useState } from 'react';
import SendIcon from './icons/SendIcon';

interface MessageInputProps {
  onSendMessage: (text: string) => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSendMessage(text.trim());
      setText('');
    }
  };

  return (
    <div className="p-4 bg-light-bg-header dark:bg-dark-bg-search">
      <form onSubmit={handleSubmit} className="flex items-center space-x-4 max-w-4xl mx-auto">
        <div className="flex-1">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message"
            className="w-full h-12 px-4 rounded-full bg-light-bg-panel dark:bg-dark-bg-header focus:outline-none focus:ring-2 focus:ring-teal-green dark:focus:ring-teal-green-dark"
          />
        </div>
        <button
          type="submit"
          className="w-12 h-12 flex-shrink-0 bg-teal-green hover:bg-teal-green-dark text-white rounded-full flex items-center justify-center transition-colors disabled:bg-gray-400"
          disabled={!text.trim()}
        >
          <SendIcon />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
