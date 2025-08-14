import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import EndCallIcon from './icons/EndCallIcon';
import MicrophoneIcon from './icons/MicrophoneIcon';
import MicrophoneMutedIcon from './icons/MicrophoneMutedIcon';
import VideoOffIcon from './icons/VideoOffIcon';
import VideoIcon from './icons/VideoIcon';
import Spinner from './Spinner';

interface VideoCallViewProps {
  user: User;
  localUser: User;
  onEndCall: () => void;
}

const VideoCallView: React.FC<VideoCallViewProps> = ({ user, localUser, onEndCall }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const getMedia = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setStream(mediaStream);
        localStreamRef.current = mediaStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing media devices.", err);
        setError("Could not access camera and microphone. Please check permissions.");
      }
    };

    getMedia();

    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (stream) {
      stream.getAudioTracks().forEach(track => (track.enabled = !isMuted));
      stream.getVideoTracks().forEach(track => (track.enabled = !isVideoOff));
    }
  }, [isMuted, isVideoOff, stream]);

  return (
    <div className="absolute inset-0 bg-dark-bg text-white flex flex-col items-center justify-between">
      {/* Remote video (simulated) */}
      <div className="absolute inset-0 w-full h-full">
        <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-black/50"></div>
      </div>

      {/* Call Info */}
      <div className="relative z-10 text-center mt-16">
        <img src={user.avatarUrl} alt={user.name} className="w-24 h-24 rounded-full mx-auto border-4 border-white/50" />
        <h2 className="text-3xl font-bold mt-4">{user.name}</h2>
        <p className="text-lg text-gray-300 mt-1">Ringing...</p>
      </div>

      {/* Local video */}
      <div className="absolute top-4 right-4 w-48 h-auto rounded-lg overflow-hidden shadow-lg z-20 border-2 border-white/20 bg-black">
        {error && <div className="w-full h-32 flex items-center justify-center text-center text-xs p-2">{error}</div>}
        {!stream && !error && <div className="w-full h-32 flex items-center justify-center"><Spinner /></div>}
        <video ref={localVideoRef} autoPlay muted playsInline className={`w-full h-full object-cover transition-opacity ${isVideoOff ? 'opacity-0' : 'opacity-100'}`} />
        {isVideoOff && (
          <div className="absolute inset-0 flex items-center justify-center">
            <img src={localUser.avatarUrl} alt="You" className="w-16 h-16 rounded-full opacity-70" />
          </div>
        )}
      </div>

      {/* Call Controls */}
      <div className="relative z-10 flex items-center space-x-6 mb-12 p-4 bg-black/20 rounded-full backdrop-blur-sm">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-4 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <MicrophoneMutedIcon className="w-6 h-6" /> : <MicrophoneIcon className="w-6 h-6" />}
        </button>
        <button
          onClick={() => setIsVideoOff(!isVideoOff)}
          className="p-4 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          aria-label={isVideoOff ? 'Turn camera on' : 'Turn camera off'}
        >
          {isVideoOff ? <VideoOffIcon className="w-6 h-6" /> : <VideoIcon className="w-6 h-6" />}
        </button>
        <button
          onClick={onEndCall}
          className="p-4 bg-red-500 rounded-full hover:bg-red-600 transition-colors transform hover:scale-105"
          aria-label="End call"
        >
          <EndCallIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default VideoCallView;
