export const checkPermission = (userRole: string, requiredRole: string): boolean => {
  const roleHierarchy: Record<string, number> = {
    user: 1,
    super_admin: 2,
    admin: 2,
  };

  return (roleHierarchy[userRole] || 0) >= (roleHierarchy[requiredRole] || 0);
};

export const getRoleDisplayName = (role: string): string => {
  const roleNames: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    user: 'Nhân viên',
  };

  return roleNames[role] || role;
};

export const isAuthenticated = (): boolean => {
  return localStorage.getItem('user') !== null;
};