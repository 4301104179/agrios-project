// Auth types
export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
}

export type UserRole = 'super_admin' | 'user';
