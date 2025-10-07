import { UserRole } from '@/contexts/AuthContext';

export const checkPermission = (userRole: UserRole, requiredRole: UserRole): boolean => {
  const roleHierarchy: Record<UserRole, number> = {
    user: 1,
    super_admin: 2,
  };

  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

export const getRoleDisplayName = (role: UserRole): string => {
  const roleNames: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    user: 'Nhân viên',
  };

  return roleNames[role];
};

export const isAuthenticated = (): boolean => {
  return localStorage.getItem('user') !== null;
};