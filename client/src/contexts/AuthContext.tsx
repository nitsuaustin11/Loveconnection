// This file provides backward compatibility with the old auth system
// Now using Replit Auth - authentication is handled by the server and useAuth hook

import React, { ReactNode } from "react";
import { useAuth as useReplitAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

// For backward compatibility, export a context that uses the new hook
export function AuthProvider({ children }: { children: ReactNode }) {
  // No state management needed - Replit Auth handles everything
  return <>{children}</>;
}

export function useAuth() {
  const { user, isLoading, isAuthenticated } = useReplitAuth();
  
  const updateUser = async (updates: any) => {
    if (!user) return;
    
    try {
      const response = await apiRequest('PATCH', `/api/users/${user.id}`, updates);
      const data = await response.json();
      
      if (response.ok) {
        // Invalidate the user query to refresh data
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
        console.log('User updated successfully:', data.user);
      }
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };
  
  const refreshUser = async () => {
    // Just invalidate the query to refetch
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
  };
  
  // These methods redirect to Replit Auth
  const login = async () => {
    window.location.href = "/api/login";
    return false;
  };
  
  const register = async () => {
    window.location.href = "/api/login";
    return false;
  };
  
  const logout = () => {
    window.location.href = "/api/logout";
  };
  
  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    refreshUser
  };
}