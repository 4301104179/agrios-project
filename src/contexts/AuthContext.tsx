import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/services/api/auth';
import type { ApiError, UserProfile, UpdateUserProfileRequest, Account, AccountDetail, UpdateAccountRequest, Role, AssignRoleRequest, RemoveRoleRequest, AccountRoles, Policy, CreatePolicyRequest, DeletePolicyRequest } from '@/services/api/types';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
}

export type UserRole = 'super_admin' | 'user';

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
  getUserProfile: () => Promise<UserProfile>;
  updateUserProfile: (profileData: UpdateUserProfileRequest) => Promise<UserProfile>;
  getAccountsList: (page?: number, limit?: number) => Promise<{
    accounts: Account[];
    pagination: {
      page: number;
      size: number;
      total: number;
      hasMore: boolean;
    };
  }>;
  getAccountDetail: (accountId: string) => Promise<AccountDetail>;
  updateAccount: (accountId: string, updateData: UpdateAccountRequest) => Promise<AccountDetail>;
  deleteAccount: (accountId: string) => Promise<{ message: string }>;
  getRoles: () => Promise<Role[]>;
  assignRole: (assignRoleData: AssignRoleRequest) => Promise<{ role: string; success: boolean }>;
  removeRole: (removeRoleData: RemoveRoleRequest) => Promise<{ role: string; success: boolean }>;
  getAccountRoles: (accountId: string) => Promise<AccountRoles>;
  getPolicies: () => Promise<Policy[]>;
  createPolicy: (policyData: CreatePolicyRequest) => Promise<{ policy: Policy; success: boolean }>;
  deletePolicy: (deleteData: DeletePolicyRequest) => Promise<{ policy: Policy; success: boolean }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is already logged in
    const initializeAuth = async () => {
      try {
        if (authService.isAuthenticated()) {
          const storedUser = authService.getStoredUser();
          if (storedUser) {
            setUser(storedUser);
            // Optionally verify token with server
            try {
              const currentUser = await authService.getCurrentUser();
              setUser(currentUser);
            } catch (error) {
              console.warn('Token verification failed, using stored user:', error);
            }
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Clear invalid auth data
        authService.logout();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Starting login process...');
      const response = await authService.login({
        identifier: email,
        password: password,
      });
      
      console.log('Login response received:', response);
      
      // Update user state immediately
      if (response.user) {
        setUser(response.user);
        console.log('User state updated:', response.user);
      } else {
        console.error('No user data in response');
        setError('Không nhận được thông tin người dùng');
        setIsLoading(false);
        return false;
      }
      
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      const apiError = error as ApiError;
      setError(apiError.message || 'Đăng nhập thất bại');
      setIsLoading(false);
      return false;
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setError(null);
      setIsLoading(false);
    }
  };

  const getUserProfile = async (): Promise<UserProfile> => {
    return await authService.getUserProfile();
  };

  const updateUserProfile = async (profileData: UpdateUserProfileRequest): Promise<UserProfile> => {
    return await authService.updateUserProfile(profileData);
  };

  const getAccountsList = async (page: number = 1, limit: number = 10) => {
    return await authService.getAccountsList(page, limit);
  };

  const getAccountDetail = async (accountId: string) => {
    return await authService.getAccountDetail(accountId);
  };

  const updateAccount = async (accountId: string, updateData: UpdateAccountRequest) => {
    return await authService.updateAccount(accountId, updateData);
  };

  const deleteAccount = async (accountId: string) => {
    return await authService.deleteAccount(accountId);
  };

  const getRoles = async () => {
    return await authService.getRoles();
  };

  const assignRole = async (assignRoleData: AssignRoleRequest) => {
    return await authService.assignRole(assignRoleData);
  };

  const removeRole = async (removeRoleData: RemoveRoleRequest) => {
    return await authService.removeRole(removeRoleData);
  };

  const getAccountRoles = async (accountId: string) => {
    return await authService.getAccountRoles(accountId);
  };

  const getPolicies = async () => {
    return await authService.getPolicies();
  };

  const createPolicy = async (policyData: CreatePolicyRequest) => {
    return await authService.createPolicy(policyData);
  };

  const deletePolicy = async (deleteData: DeletePolicyRequest) => {
    return await authService.deletePolicy(deleteData);
  };

  const value: AuthContextType = {
    user,
    setUser,
    login,
    logout,
    isLoading,
    error,
    getUserProfile,
    updateUserProfile,
    getAccountsList,
    getAccountDetail,
    updateAccount,
    deleteAccount,
    getRoles,
    assignRole,
    removeRole,
    getAccountRoles,
    getPolicies,
    createPolicy,
    deletePolicy
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}