
import React, { useState, useCallback } from 'react';
import { User } from '../types';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import UsersIcon from './icons/UsersIcon';
import CheckboxCheckedIcon from './icons/CheckboxCheckedIcon';
import CheckboxUncheckedIcon from './icons/CheckboxUncheckedIcon';
import ArrowRightIcon from './icons/ArrowRightIcon';

interface CreateGroupProps {
  contacts: User[];
  onClose: () => void;
  onCreate: (details: { name: string, memberIds: string[] }) => void;
}

const CreateGroup: React.FC<CreateGroupProps> = ({ contacts, onClose, onCreate }) => {
  const [step, setStep] = useState(1);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');

  const handleToggleMember = (userId: string) => {
    setSelectedMembers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleNext = () => {
    if (selectedMembers.length > 0) {
      setStep(2);
    }
  };

  const handleCreate = () => {
    if (groupName.trim() && selectedMembers.length > 0) {
      onCreate({ name: groupName.trim(), memberIds: selectedMembers });
    }
  };

  return (
    <div className="absolute inset-0 bg-light-bg dark:bg-dark-bg flex flex-col w-full h-full z-20 animate-slide-in-left">
      <header className="flex items-center p-4 h-[60px] bg-light-bg-header dark:bg-dark-bg-header text-light-text-primary dark:text-dark-text-primary sticky top-0 z-10 shadow-sm">
        <button onClick={step === 1 ? onClose : () => setStep(1)} className="p-2 -ml-2 mr-4 rounded-full hover:bg-light-hover dark:hover:bg-dark-hover" aria-label="Go back">
          <ArrowLeftIcon className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-semibold">{step === 1 ? 'Add group participants' : 'New group'}</h2>
      </header>
      
      {step === 1 ? (
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 pt-6 pb-2"><h3 className="font-semibold text-teal-green-dark dark:text-teal-green text-sm">CONTACTS</h3></div>
          {contacts.map(user => (
            <div key={user.id} onClick={() => handleToggleMember(user.id)} className="flex items-center p-4 cursor-pointer hover:bg-light-hover dark:hover:bg-dark-hover transition-colors">
              <img src={user.avatarUrl} alt={user.name} className="w-12 h-12 rounded-full mr-4" />
              <div className="flex-1">
                <h3 className="text-base text-light-text-primary dark:text-dark-text-primary">{user.name}</h3>
              </div>
              <div>
                {selectedMembers.includes(user.id) ? 
                    <CheckboxCheckedIcon className="w-6 h-6 text-teal-green" /> : 
                    <CheckboxUncheckedIcon className="w-6 h-6 text-light-icon dark:text-dark-icon" />
                }
              </div>
            </div>
          ))}
          {selectedMembers.length > 0 && (
            <div className="fixed bottom-8 right-8">
                <button onClick={handleNext} className="w-16 h-16 bg-teal-green text-white rounded-full shadow-lg flex items-center justify-center hover:bg-teal-green-dark transition-colors">
                    <ArrowRightIcon />
                </button>
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-center p-4 my-4 bg-light-bg-panel dark:bg-dark-bg-panel rounded-lg">
            <div className="w-16 h-16 rounded-full bg-light-bg-header dark:bg-dark-bg-header flex items-center justify-center mr-4">
                <UsersIcon className="w-8 h-8 text-light-icon dark:text-dark-icon" />
            </div>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Group name"
              className="flex-1 bg-transparent text-lg focus:outline-none border-b-2 border-teal-green-dark dark:border-teal-green pb-1"
              autoFocus
            />
          </div>
           <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary px-4">Provide a group name and an optional group icon.</p>
           <div className="mt-auto p-4">
             <button onClick={handleCreate} disabled={!groupName.trim()} className="w-full bg-teal-green text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-green-dark transition-colors disabled:bg-gray-400">
                Create Group
            </button>
           </div>
        </div>
      )}
    </div>
  );
};


const ArrowRightIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 24 24" width="24" height="24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14"></path>
        <path d="M12 5l7 7-7 7"></path>
    </svg>
);

export default CreateGroup;
