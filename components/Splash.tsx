
import React from 'react';

const Splash: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-light-bg dark:bg-dark-bg-panel border-l border-light-border dark:border-dark-border">
      <div className="max-w-md">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className="w-24 h-24 mx-auto mb-6 text-teal-green"
          fill="currentColor"
        >
          <path d="M20.5 3.5c-2.4 0-4.6.9-6.3 2.6-1.7-1.7-3.9-2.6-6.3-2.6-4.9 0-8.9 4-8.9 8.9 0 5.4 9.3 11.1 14.2 11.1s10.2-5.7 10.2-11.1c0-4.9-4-8.9-8.9-8.9zm-1.1 16.3c-2.4 0-4.4-1.6-5.1-3.7h-1.2c-.7 2.1-2.7 3.7-5.1 3.7-3.1 0-5.6-2.5-5.6-5.6s2.5-5.6 5.6-5.6c1.9 0 3.6 1 4.6 2.5.4.6.9 1.2 1.5 1.7.6-.5 1.1-1.1 1.5-1.7 1-1.5 2.7-2.5 4.6-2.5 3.1 0 5.6 2.5 5.6 5.6s-2.5 5.6-5.6 5.6z" />
        </svg>
        <h1 className="text-3xl font-light text-light-text-primary dark:text-dark-text-primary mb-2">
          React Messenger
        </h1>
        <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4">
          Select a chat to start messaging. All conversations are powered by AI assistants with unique personalities.
        </p>
        <div className="border-t border-light-border dark:border-dark-border mt-6 pt-4">
          <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
             Messages are not end-to-end encrypted. This is a demo application.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Splash;
