// Utility file để test API integration
import { authService } from '@/services/api/auth';

export const testLogin = async () => {
  try {
    console.log('Testing login API...');
    
    const result = await authService.login({
      identifier: 'admin@agriculture.com',
      password: 'Admin123'
    });
    
    console.log('Login successful:', result);
    return result;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};

export const testLogout = async () => {
  try {
    console.log('Testing logout API...');
    await authService.logout();
    console.log('Logout successful');
  } catch (error) {
    console.error('Logout failed:', error);
    throw error;
  }
};

// Test function có thể gọi từ browser console
(window as any).testAPI = {
  login: testLogin,
  logout: testLogout,
};
