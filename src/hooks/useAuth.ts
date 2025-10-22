import { useAuth as useAuthContext } from '@/contexts/AuthContext';
import { checkPermission, getRoleDisplayName } from '@/lib/auth';

export function useAuth() {
  const auth = useAuthContext();
  
  const hasPermission = (requiredRole: string): boolean => {
    if (!auth.user) return false;
    return checkPermission(auth.user.role, requiredRole);
  };
  
  const hasAnyPermission = (roles: string[]): boolean => {
    if (!auth.user) return false;
    return roles.some(role => checkPermission(auth.user!.role, role));
  };
  
  const hasAllPermissions = (roles: string[]): boolean => {
    if (!auth.user) return false;
    return roles.every(role => checkPermission(auth.user!.role, role));
  };
  
  const getRoleDisplay = (): string => {
    if (!auth.user) return '';
    return getRoleDisplayName(auth.user.role);
  };
  
  return {
    ...auth,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    getRoleDisplay,
  };
}
