import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, PatientProfile, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  profile: PatientProfile | null;
  token: string | null;
  role: UserRole;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { name: string; email: string; password: string; confirmPassword: string }) => Promise<void>;
  logout: () => void;
  switchRole: (newRole: UserRole) => void;
  switchPatientAccount: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('ovashield_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function initAuth() {
      try {
        const storedToken = localStorage.getItem('ovashield_token');
        const data = await api.getMe(storedToken || undefined);
        setUser(data.user);
        setProfile(data.profile);
      } catch (err) {
        console.error('Failed to restore session:', err);
      } finally {
        setIsLoading(false);
      }
    }
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await api.login(email, password);
      setUser(data.user);
      setProfile(data.profile);
      setToken(data.token);
      localStorage.setItem('ovashield_token', data.token);
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (formData: { name: string; email: string; password: string; confirmPassword: string }) => {
    setIsLoading(true);
    try {
      const data = await api.signup(formData);
      setUser(data.user);
      setProfile(data.profile);
      setToken(data.token);
      localStorage.setItem('ovashield_token', data.token);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setProfile(null);
    setToken(null);
    localStorage.removeItem('ovashield_token');
  };

  const switchRole = async (newRole: UserRole) => {
    setIsLoading(true);
    try {
      if (newRole === 'doctor') {
        await login('doctor@ovashield.health', 'doctor123');
      } else {
        await login('sophia@example.com', 'patient123');
      }
    } catch (err) {
      console.error('Role switch failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const switchPatientAccount = async (email: string) => {
    setIsLoading(true);
    try {
      await login(email, 'patient123');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (token) {
      try {
        const data = await api.getMe(token);
        setUser(data.user);
        setProfile(data.profile);
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        role: user?.role || 'patient',
        isLoading,
        login,
        signup,
        logout,
        switchRole,
        switchPatientAccount,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
