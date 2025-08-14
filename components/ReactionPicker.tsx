
import React from 'react';

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

interface ReactionPickerProps {
  onSelectEmoji: (emoji: string) => void;
  isSentByUser: boolean;
}

const ReactionPicker: React.FC<ReactionPickerProps> = ({ onSelectEmoji, isSentByUser }) => {
  return (
    <div className={`absolute -top-12 z-20 ${isSentByUser ? 'right-0' : 'left-0'}`}>
      <div className="flex items-center space-x-1 bg-light-bg-panel dark:bg-dark-bg-header p-1.5 rounded-full shadow-lg border border-light-border dark:border-dark-border">
        {EMOJIS.map(emoji => (
          <button
            key={emoji}
            onClick={(e) => {
              e.stopPropagation();
              onSelectEmoji(emoji);
            }}
            className="text-2xl hover:scale-125 transition-transform p-1"
            aria-label={`React with ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ReactionPicker;
