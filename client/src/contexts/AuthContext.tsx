import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiRequest } from '@/lib/queryClient';
import { CURRENT_TERMS_VERSION } from '@/components/TermsAndConditions';

export interface User {
  id: string;
  username: string;
  primaryNeed?: string | null;
  secondaryNeed?: string | null;
  personalityType?: string | null;
  completedTestAt?: string | null;
  partnerId?: string | null;
  termsAccepted?: number;
  termsAcceptedAt?: string | null;
  termsVersion?: string | null;
  introHidden?: number;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
  acceptTerms: (termsVersion: string) => Promise<boolean>;
  hideIntro: () => Promise<boolean>;
  needsTermsAcceptance: boolean;
  shouldShowIntro: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user on mount
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const response = await apiRequest('POST', '/api/auth/login', { username, password });
      const data = await response.json();
      
      if (response.ok) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const register = async (username: string, password: string): Promise<boolean> => {
    try {
      const response = await apiRequest('POST', '/api/auth/register', { username, password });
      const data = await response.json();
      
      if (response.ok) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    
    try {
      const response = await apiRequest('PATCH', `/api/users/${user.id}`, updates);
      const data = await response.json();
      
      if (response.ok) {
        const updatedUser = data.user;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        console.log('User updated successfully:', updatedUser);
      } else if (response.status === 404) {
        console.log('User not found during update, logging out...');
        logout();
      }
    } catch (error) {
      console.error('Failed to update user:', error);
      if (error instanceof Error && error.message.includes('404')) {
        console.log('User not found during update, logging out...');
        logout();
      }
    }
  };

  const refreshUser = async () => {
    if (!user) return;
    
    try {
      const response = await apiRequest('GET', `/api/users/${user.id}`);
      const data = await response.json();
      
      if (response.ok) {
        setUser(data);
        localStorage.setItem('user', JSON.stringify(data));
        console.log('User data refreshed:', data);
      } else if (response.status === 404) {
        console.log('User not found during refresh, logging out...');
        logout();
      }
    } catch (error) {
      console.error('Failed to refresh user data:', error);
      if (error instanceof Error && error.message.includes('404')) {
        console.log('User not found during refresh, logging out...');
        logout();
      }
    }
  };

  const acceptTerms = async (termsVersion: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const response = await apiRequest('POST', '/api/auth/accept-terms', {
        userId: user.id,
        termsVersion
      });
      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        return true;
      }
      
      // If user not found, log them out
      if (response.status === 404) {
        console.log('User not found, logging out...');
        logout();
        return false;
      }
      
      return false;
    } catch (error) {
      console.error('Failed to accept terms:', error);
      
      // Check if it's a 404 error for user not found
      if (error instanceof Error && error.message.includes('404')) {
        console.log('User not found, logging out...');
        logout();
      }
      
      return false;
    }
  };

  const hideIntro = async (): Promise<boolean> => {
    if (!user) return false;

    try {
      const response = await apiRequest('POST', '/api/auth/hide-intro', {
        userId: user.id
      });
      const data = await response.json();

      if (response.ok) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to hide intro:', error);
      return false;
    }
  };

  // Check if user needs to accept terms
  const needsTermsAcceptance = Boolean(
    user && 
    (!user.termsAccepted || 
     user.termsVersion !== CURRENT_TERMS_VERSION)
  );

  // Check if user should see intro screen
  const shouldShowIntro = Boolean(
    user && 
    user.termsAccepted && 
    user.termsVersion === CURRENT_TERMS_VERSION &&
    !user.introHidden
  );

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      logout, 
      updateUser, 
      refreshUser, 
      acceptTerms,
      hideIntro, 
      needsTermsAcceptance,
      shouldShowIntro, 
      isLoading 
    }}>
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