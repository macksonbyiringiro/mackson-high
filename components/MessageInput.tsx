
import React, { useState, useRef, useEffect } from 'react';
import SendIcon from './icons/SendIcon';
import ClipIcon from './icons/ClipIcon';
import XIcon from './icons/XIcon';
import MicrophoneIcon from './icons/MicrophoneIcon';

interface MessageInputProps {
  onSendMessage: (data: {
    text: string;
    imageFile: File | null;
    audio: { base64: string; mimeType: string; duration: number } | null;
  }) => void;
}

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage }) => {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isCancelling, setIsCancelling] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const micButtonRef = useRef<HTMLButtonElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = event => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorderRef.current?.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          if (!isCancelling) {
            onSendMessage({
              text: '',
              imageFile: null,
              audio: { base64: base64String, mimeType: audioBlob.type, duration: recordingTime },
            });
          }
        };
        reader.readAsDataURL(audioBlob);

        // Clean up stream
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setIsCancelling(false);
      setRecordingTime(0);
      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Microphone access denied:", err);
      alert("Microphone access is required to send voice messages. Please enable it in your browser settings.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    setIsRecording(false);
  };

  const handleMicButtonDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    startRecording();
  };

  const handleMicButtonUp = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    stopRecording();
  };
  
  const handleMicButtonMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isRecording || !micButtonRef.current) return;
    
    let clientX: number;
    if ('touches' in e) {
        clientX = e.touches[0].clientX;
    } else {
        clientX = e.clientX;
    }

    const buttonRect = micButtonRef.current.getBoundingClientRect();
    // Consider a cancel if moved 50px to the left of the button's start
    const cancelThreshold = buttonRect.left - 50; 
    
    if (clientX < cancelThreshold) {
      setIsCancelling(true);
    } else {
      setIsCancelling(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mouseup', stopRecording);
    document.addEventListener('touchend', stopRecording);
    
    return () => {
      document.removeEventListener('mouseup', stopRecording);
      document.removeEventListener('touchend', stopRecording);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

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
    if (e.target) e.target.value = '';
  };

  const removeImage = () => {
      setImageFile(null);
      setImagePreview(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() || imageFile) {
      onSendMessage({ text: text.trim(), imageFile, audio: null });
      setText('');
      removeImage();
    }
  };

  const showMicButton = !text.trim() && !imageFile;

  return (
    <div className="p-2 sm:p-4 bg-light-bg-header dark:bg-dark-bg-search">
      {imagePreview && (
          <div className="relative w-24 h-24 mb-2 rounded-md overflow-hidden shadow-md mx-auto max-w-4xl">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <button onClick={removeImage} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors" aria-label="Remove image">
                  <XIcon className="w-4 h-4" />
              </button>
          </div>
      )}
      <div className="flex items-center space-x-2 max-w-4xl mx-auto">
        <div className="flex-1 flex items-center h-12 rounded-full bg-light-bg-panel dark:bg-dark-bg-header">
           {!isRecording ? (
            <>
            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-3 text-light-icon dark:text-dark-icon hover:text-light-text-primary dark:hover:text-dark-text-primary"
                aria-label="Attach file"
            >
                <ClipIcon className="w-6 h-6" />
                <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
            </button>
            <form onSubmit={handleSubmit} className="w-full h-full flex">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message"
                className="w-full h-full pr-4 bg-transparent focus:outline-none"
              />
            </form>
            </>
           ) : (
            <div className="w-full flex items-center justify-between px-4">
                <div className="flex items-center">
                    <span className="relative flex h-3 w-3 mr-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <span className="text-sm font-mono text-light-text-primary dark:text-dark-text-primary">{formatTime(recordingTime)}</span>
                </div>
                <div className={`text-sm text-light-text-secondary dark:text-dark-text-secondary transition-opacity ${isCancelling ? 'opacity-100' : 'opacity-50'}`}>
                    &larr; Slide to cancel
                </div>
            </div>
           )}
        </div>

        {showMicButton ? (
           <button
            ref={micButtonRef}
            onMouseDown={handleMicButtonDown}
            onTouchStart={handleMicButtonDown}
            onMouseUp={handleMicButtonUp}
            onTouchEnd={handleMicButtonUp}
            onMouseMove={handleMicButtonMove}
            onTouchMove={handleMicButtonMove}
            className={`w-12 h-12 flex-shrink-0 text-white rounded-full flex items-center justify-center transition-transform duration-200 ${isRecording ? 'bg-red-500 scale-110' : 'bg-teal-green hover:bg-teal-green-dark'}`}
            aria-label="Record voice message"
          >
            <MicrophoneIcon />
          </button>
        ) : (
          <button
            type="submit"
            onClick={handleSubmit}
            className="w-12 h-12 flex-shrink-0 bg-teal-green hover:bg-teal-green-dark text-white rounded-full flex items-center justify-center transition-colors disabled:bg-gray-400 dark:disabled:bg-dark-bg-panel"
            disabled={!text.trim() && !imageFile}
            aria-label="Send message"
          >
            <SendIcon />
          </button>
        )}
      </div>
    </div>
  );
};

export default MessageInput;