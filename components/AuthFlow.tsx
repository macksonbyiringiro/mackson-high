
import React, { useState, FormEvent } from 'react';
import { User } from '../types';
import PhoneIcon from './icons/PhoneIcon';
import UserIcon from './icons/UserIcon';
import PencilIcon from './icons/PencilIcon';
import Spinner from './Spinner';
import LockIcon from './icons/LockIcon';
import ArrowLeftIcon from './icons/ArrowLeftIcon';

interface AuthFlowProps {
  onRegister: (profile: { name: string; about: string }) => void;
  onLogin: (userId: string) => void;
  users: { [id: string]: User };
}

type Step = 'welcome' | 'phone' | 'otp' | 'profile';

const AuthFlow: React.FC<AuthFlowProps> = ({ onRegister, onLogin, users }) => {
  const [step, setStep] = useState<Step>('welcome');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [about, setAbout] = useState('Hey there! I am using React Messenger.');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDemoLogin, setShowDemoLogin] = useState(false);
  const [password, setPassword] = useState('');

  const handlePhoneSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (phone.length < 10) {
      setError('Please enter a valid phone number.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
    }, 1000); // Simulate sending OTP
  };
  
  const handleOtpSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (otp.length < 6) {
        setError('Please enter the 6-digit code.');
        return;
    }
    setIsLoading(true);
    setTimeout(() => {
        setIsLoading(false);
        setStep('profile');
    }, 1000); // Simulate verifying OTP
  };

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
        setError('Please enter your name.');
        return;
    }
    setIsLoading(true);
    setTimeout(() => {
        setIsLoading(false);
        onRegister({ name, about });
    }, 1000); // Simulate registration
  };

  const handleDemoLogin = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (password === 'password123') {
        onLogin('me');
      } else {
        setError('Incorrect password. Hint: try "password123"');
      }
    }, 500);
  };
  
  const renderStep = () => {
    switch (step) {
      case 'welcome':
        return (
            <div className="text-center">
              {showDemoLogin ? (
                <>
                  <div className="flex items-center mb-6 text-left">
                    <button onClick={() => { setShowDemoLogin(false); setError(''); setPassword(''); }} className="p-2 -ml-2 mr-2 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Go back">
                        <ArrowLeftIcon />
                    </button>
                      <h2 className="text-2xl font-semibold">Login as Demo User</h2>
                  </div>
                  <form onSubmit={handleDemoLogin}>
                      <div className="relative mb-4">
                          <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-light-icon dark:text-dark-icon" />
                          <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Password"
                          className="w-full h-14 pl-12 pr-4 rounded-lg bg-light-bg-panel dark:bg-dark-bg-header focus:outline-none focus:ring-2 focus:ring-teal-green dark:focus:ring-teal-green-dark"
                          autoFocus
                          />
                      </div>
                      <button type="submit" disabled={isLoading} className="w-full h-12 flex items-center justify-center bg-teal-green hover:bg-teal-green-dark text-white font-bold rounded-lg transition-colors disabled:bg-gray-400">
                          {isLoading ? <Spinner /> : 'Login'}
                      </button>
                  </form>
                </>
              ) : (
                <>
                  <h1 className="text-3xl font-light text-light-text-primary dark:text-dark-text-primary mb-2">Welcome to React Messenger</h1>
                  <p className="text-light-text-secondary dark:text-dark-text-secondary mb-8">A Gemini-powered chat demo.</p>
                  <button 
                    onClick={() => setStep('phone')} 
                    className="w-full bg-teal-green hover:bg-teal-green-dark text-white font-bold py-3 px-4 rounded-lg transition-colors"
                  >
                    Register New Account
                  </button>
                  <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary my-4">OR</p>
                  <button 
                    onClick={() => setShowDemoLogin(true)} 
                    className="w-full bg-dark-bg-header hover:bg-dark-hover text-white font-bold py-3 px-4 rounded-lg transition-colors"
                  >
                    Login as Demo User
                  </button>
                </>
              )}
            </div>
        );
      case 'phone':
        return (
          <>
            <h2 className="text-2xl font-semibold mb-2 text-center">Enter your phone number</h2>
            <p className="text-center text-light-text-secondary dark:text-dark-text-secondary mb-6">We'll send you a confirmation code.</p>
            <form onSubmit={handlePhoneSubmit}>
              <div className="relative mb-4">
                <PhoneIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-light-icon dark:text-dark-icon" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="Phone number"
                  className="w-full h-14 pl-12 pr-4 rounded-lg bg-light-bg-panel dark:bg-dark-bg-header focus:outline-none focus:ring-2 focus:ring-teal-green dark:focus:ring-teal-green-dark"
                  autoFocus
                />
              </div>
              <button type="submit" disabled={isLoading} className="w-full h-12 flex items-center justify-center bg-teal-green hover:bg-teal-green-dark text-white font-bold rounded-lg transition-colors disabled:bg-gray-400">
                {isLoading ? <Spinner /> : 'Continue'}
              </button>
            </form>
          </>
        );
      case 'otp':
        return (
            <>
              <h2 className="text-2xl font-semibold mb-2 text-center">Verify your number</h2>
              <p className="text-center text-light-text-secondary dark:text-dark-text-secondary mb-6">Enter the code we sent to {phone}.</p>
              <form onSubmit={handleOtpSubmit}>
                <div className="relative mb-4">
                   <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="______"
                    className="w-full h-14 text-center tracking-[1em] text-2xl font-mono rounded-lg bg-light-bg-panel dark:bg-dark-bg-header focus:outline-none focus:ring-2 focus:ring-teal-green dark:focus:ring-teal-green-dark"
                    autoFocus
                  />
                </div>
                <button type="submit" disabled={isLoading} className="w-full h-12 flex items-center justify-center bg-teal-green hover:bg-teal-green-dark text-white font-bold rounded-lg transition-colors disabled:bg-gray-400">
                  {isLoading ? <Spinner /> : 'Verify'}
                </button>
                <button type="button" onClick={() => setStep('phone')} className="text-center w-full mt-4 text-sm text-teal-green hover:underline">
                  Wrong number?
                </button>
              </form>
            </>
          );
        case 'profile':
            return (
                <>
                  <h2 className="text-2xl font-semibold mb-6 text-center">Set up your profile</h2>
                   <div className="flex justify-center mb-6">
                       <div className="relative">
                        <div className="w-32 h-32 rounded-full bg-light-bg-header dark:bg-dark-bg-header flex items-center justify-center">
                            <UserIcon className="w-16 h-16 text-light-icon dark:text-dark-icon" />
                        </div>
                        <button className="absolute bottom-0 right-0 bg-teal-green text-white p-3 rounded-full shadow-lg hover:bg-teal-green-dark" aria-label="Add profile picture" onClick={() => alert('Feature coming soon!')}>
                            <PencilIcon className="w-5 h-5"/>
                        </button>
                       </div>
                   </div>
                  <form onSubmit={handleProfileSubmit}>
                    <div className="mb-4">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your Name"
                        className="w-full h-12 px-4 rounded-lg bg-light-bg-panel dark:bg-dark-bg-header focus:outline-none focus:ring-2 focus:ring-teal-green dark:focus:ring-teal-green-dark"
                        autoFocus
                      />
                    </div>
                     <div className="mb-4">
                      <textarea
                        value={about}
                        onChange={(e) => setAbout(e.target.value)}
                        placeholder="About"
                        rows={2}
                        className="w-full p-4 rounded-lg bg-light-bg-panel dark:bg-dark-bg-header focus:outline-none focus:ring-2 focus:ring-teal-green dark:focus:ring-teal-green-dark"
                      />
                    </div>
                    <button type="submit" disabled={isLoading} className="w-full h-12 flex items-center justify-center bg-teal-green hover:bg-teal-green-dark text-white font-bold rounded-lg transition-colors disabled:bg-gray-400">
                      {isLoading ? <Spinner /> : 'Finish'}
                    </button>
                  </form>
                </>
              );
    }
  };

  return (
    <div className="h-screen w-screen bg-light-bg dark:bg-dark-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        {renderStep()}
      </div>
    </div>
  );
};

export default AuthFlow;
