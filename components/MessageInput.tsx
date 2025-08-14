
import React, { useState, useRef } from 'react';
import SendIcon from './icons/SendIcon';
import ClipIcon from './icons/ClipIcon';
import XIcon from './icons/XIcon';

interface MessageInputProps {
  onSendMessage: (text: string, image: File | null) => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage }) => {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
    // Reset file input value to allow selecting the same file again
    if (e.target) e.target.value = '';
  };

  const removeImage = () => {
      setImageFile(null);
      setImagePreview(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() || imageFile) {
      onSendMessage(text.trim(), imageFile);
      setText('');
      removeImage();
    }
  };

  return (
    <div className="p-4 bg-light-bg-header dark:bg-dark-bg-search">
      {imagePreview && (
          <div className="relative w-24 h-24 mb-2 rounded-md overflow-hidden shadow-md mx-auto max-w-4xl">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <button onClick={removeImage} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors" aria-label="Remove image">
                  <XIcon className="w-4 h-4" />
              </button>
          </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-center space-x-2 max-w-4xl mx-auto">
        <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
        <div className="flex-1 flex items-center h-12 rounded-full bg-light-bg-panel dark:bg-dark-bg-header focus-within:ring-2 focus-within:ring-teal-green dark:focus-within:ring-teal-green-dark">
          <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-light-icon dark:text-dark-icon hover:text-light-text-primary dark:hover:text-dark-text-primary"
              aria-label="Attach file"
          >
              <ClipIcon className="w-6 h-6" />
          </button>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message"
            className="w-full h-full pr-4 bg-transparent focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-12 h-12 flex-shrink-0 bg-teal-green hover:bg-teal-green-dark text-white rounded-full flex items-center justify-center transition-colors disabled:bg-gray-400 dark:disabled:bg-dark-bg-panel"
          disabled={!text.trim() && !imageFile}
          aria-label="Send message"
        >
          <SendIcon />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
