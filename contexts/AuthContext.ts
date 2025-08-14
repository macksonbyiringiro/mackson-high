
import { createContext } from 'react';
import { User } from '../types';

export interface AuthContextType {
  currentUserId: string | null;
  currentUser: User | null;
}

export const AuthContext = createContext<AuthContextType>({
    currentUserId: null,
    currentUser: null,
});
