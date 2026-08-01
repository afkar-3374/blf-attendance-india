import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '../types/attendance';
import { getUserById } from '../services/storage';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (userId: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AUTH_SESSION_KEY = 'blf_active_user_session';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedUserId = localStorage.getItem(AUTH_SESSION_KEY);
      if (savedUserId) {
        try {
          const u = await getUserById(savedUserId);
          if (u && u.status === 'Active') {
            setUser(u);
          } else {
            localStorage.removeItem(AUTH_SESSION_KEY);
          }
        } catch (e) {
          console.error('Failed restoring auth session:', e);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (userId: string): Promise<{ success: boolean; message?: string }> => {
    if (!userId || !userId.trim()) {
      return { success: false, message: 'Please enter a valid User ID.' };
    }

    try {
      const foundUser = await getUserById(userId.trim());

      if (!foundUser) {
        return {
          success: false,
          message: `User ID '${userId}' not found in database. Please check your ID or contact Admin.`
        };
      }

      if (foundUser.status === 'Inactive') {
        return {
          success: false,
          message: `Account '${foundUser.userId}' is marked INACTIVE. Please contact Admin.`
        };
      }

      setUser(foundUser);
      localStorage.setItem(AUTH_SESSION_KEY, foundUser.userId);
      return { success: true };
    } catch {
      return { success: false, message: 'Authentication error. Please try again.' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_SESSION_KEY);
  };

  const refreshUser = async () => {
    if (user) {
      const updated = await getUserById(user.userId);
      if (updated) setUser(updated);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
