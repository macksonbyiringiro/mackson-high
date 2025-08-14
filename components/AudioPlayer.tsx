
import React, { useState, useRef, useEffect } from 'react';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';

interface AudioPlayerProps {
  audioData: {
    base64: string;
    mimeType: string;
    duration: number;
  };
  senderAvatarUrl: string;
  isSentByUser: boolean;
}

const formatDuration = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioData, senderAvatarUrl, isSentByUser }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [hasBeenPlayed, setHasBeenPlayed] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressBarRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const byteCharacters = atob(audioData.base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: audioData.mimeType });
    const url = URL.createObjectURL(blob);

    if (audioRef.current) {
      audioRef.current.src = url;
    }

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [audioData]);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
        if(!hasBeenPlayed) setHasBeenPlayed(true);
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const newProgress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(newProgress);
      setCurrentTime(audioRef.current.currentTime);
    }
  };
  
  const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime(0);
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = (Number(e.target.value) / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress(Number(e.target.value));
    }
  };

  const thumbStyle = {
    '--thumb-image-url': `url(${senderAvatarUrl})`,
    '--thumb-size': hasBeenPlayed ? '12px' : '20px',
    '--thumb-color-sent': 'white',
    '--thumb-color-received': '#8696a0',
  } as React.CSSProperties;
  
  const trackColor = isSentByUser 
    ? 'bg-white/30 dark:bg-white/30' 
    : 'bg-gray-300 dark:bg-dark-text-secondary';
    
  const progressColor = isSentByUser 
    ? 'bg-white dark:bg-white'
    : 'bg-teal-green dark:bg-teal-green';

  return (
    <div className="flex items-center w-full p-2 gap-2 text-light-text-primary dark:text-dark-text-primary">
      <style>
        {`
          .custom-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: var(--thumb-size);
            height: var(--thumb-size);
            background-color: ${isSentByUser ? 'var(--thumb-color-sent)' : 'var(--thumb-color-received)'};
            background-image: ${!hasBeenPlayed && !isSentByUser ? 'var(--thumb-image-url)' : 'none'};
            background-size: cover;
            border-radius: 50%;
            cursor: pointer;
            margin-top: -4px;
            border: none;
          }
          .custom-slider::-moz-range-thumb {
            width: var(--thumb-size);
            height: var(--thumb-size);
            background-color: ${isSentByUser ? 'var(--thumb-color-sent)' : 'var(--thumb-color-received)'};
            background-image: ${!hasBeenPlayed && !isSentByUser ? 'var(--thumb-image-url)' : 'none'};
            background-size: cover;
            border-radius: 50%;
            cursor: pointer;
            border: none;
          }
        `}
      </style>
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onEnded={handleEnded}
      />
      <button onClick={togglePlayPause} className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full ${isSentByUser ? 'text-white' : 'text-light-icon dark:text-dark-icon'}`}>
        {isPlaying ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
      </button>
      <div className="flex-1 flex items-center relative h-4">
        <div
          className={`absolute top-1/2 -translate-y-1/2 left-0 h-1 w-full rounded-full ${trackColor}`}
        >
           <div className={`h-full rounded-full ${progressColor}`} style={{ width: `${progress}%` }}></div>
        </div>
        <input
            type="range"
            ref={progressBarRef}
            min="0"
            max="100"
            value={progress}
            onChange={handleSeek}
            className="custom-slider absolute top-1/2 -translate-y-1/2 left-0 w-full h-1 bg-transparent appearance-none cursor-pointer z-10"
            style={thumbStyle}
        />
      </div>
      <span className={`text-xs w-12 text-right ${isSentByUser ? 'text-white/80' : 'text-light-text-secondary dark:text-dark-text-secondary'}`}>
        {formatDuration(isPlaying ? currentTime : audioData.duration)}
      </span>
    </div>
  );
};

export default AudioPlayer;