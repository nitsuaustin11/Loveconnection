// Hybrid authentication: Replit Auth in production, test accounts in development

import React, { ReactNode, createContext, useContext, useState, useEffect } from "react";
import { useAuth as useReplitAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

// Check if we're using Replit Auth (production) or test accounts (development)
// This needs to be reactive to URL changes
function getUseReplitAuthMode() {
  const urlParams = new URLSearchParams(window.location.search);
  const forceDevMode = urlParams.get('dev') === 'true';
  const isDevelopment = forceDevMode ||
                        window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1' ||
                        window.location.hostname.includes('webview');
  return !isDevelopment && !!window.location.hostname;
}

interface AuthContextType {
  user: any;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username?: string, password?: string) => Promise<boolean>;
  register: (username?: string, password?: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: any) => Promise<void>;
  refreshUser: () => Promise<void>;
  isReplitAuth: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const useReplitAuthMode = getUseReplitAuthMode();
  console.log('AuthProvider - useReplitAuthMode:', useReplitAuthMode, 'URL:', window.location.href);
  const replitAuth = useReplitAuthMode ? useReplitAuth() : null;
  const [devUser, setDevUser] = useState<any>(null);
  const [devLoading, setDevLoading] = useState(true);
  
  useEffect(() => {
    if (!useReplitAuthMode) {
      // In dev mode, check localStorage for logged in user
      const storedUser = localStorage.getItem('test-user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setDevUser(userData);
        // Set auth header for dev mode
        localStorage.setItem('test-user-id', userData.id);
      }
      setDevLoading(false);
    }
  }, []);
  
  const devLogin = async (username: string, password: string): Promise<boolean> => {
    try {
      console.log('Dev login attempt:', username);
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      console.log('Login response:', response.ok, data);
      
      if (response.ok && data.user) {
        console.log('Setting user:', data.user);
        setDevUser(data.user);
        localStorage.setItem('test-user', JSON.stringify(data.user));
        localStorage.setItem('test-user-id', data.user.id);
        console.log('User set, should be authenticated now');
        return true;
      }
      console.log('Login failed');
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };
  
  const devLogout = () => {
    setDevUser(null);
    localStorage.removeItem('test-user');
    localStorage.removeItem('test-user-id');
    // No need to reload, state update will trigger re-render
  };
  
  console.log('AuthProvider - devUser:', devUser, 'devLoading:', devLoading);
  
  const value: AuthContextType = useReplitAuthMode ? {
    user: replitAuth?.user,
    isLoading: replitAuth?.isLoading || false,
    isAuthenticated: replitAuth?.isAuthenticated || false,
    login: async () => {
      window.location.href = "/api/login";
      return false;
    },
    register: async () => {
      window.location.href = "/api/login";
      return false;
    },
    logout: () => {
      window.location.href = "/api/logout";
    },
    updateUser: async (updates: any) => {
      if (!replitAuth?.user) return;
      const response = await apiRequest('PATCH', `/api/users/${replitAuth.user.id}`, updates);
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      }
    },
    refreshUser: async () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    isReplitAuth: true
  } : {
    user: devUser,
    isLoading: devLoading,
    isAuthenticated: !!devUser,
    login: devLogin,
    register: devLogin, // Same as login for test accounts
    logout: devLogout,
    updateUser: async (updates: any) => {
      if (!devUser) return;
      const response = await fetch(`/api/users/${devUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': devUser.id
        },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        const data = await response.json();
        setDevUser(data.user);
        localStorage.setItem('test-user', JSON.stringify(data.user));
      }
    },
    refreshUser: async () => {
      if (!devUser) return;
      const response = await fetch(`/api/users/${devUser.id}`, {
        headers: { 'x-user-id': devUser.id }
      });
      if (response.ok) {
        const data = await response.json();
        setDevUser(data);
        localStorage.setItem('test-user', JSON.stringify(data));
      }
    },
    isReplitAuth: false
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
