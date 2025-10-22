// Test login functionality
import { authService } from '@/services/api/auth';

export const testLoginAPI = async () => {
  console.log('🧪 Testing Login API...');
  
  try {
    // Test login with the provided credentials
    const result = await authService.login({
      identifier: 'admin@agriculture.com',
      password: 'Admin123'
    });
    
    console.log('✅ Login successful!');
    console.log('User data:', result.user);
    console.log('Token:', result.token ? 'Present' : 'Missing');
    console.log('Refresh Token:', result.refreshToken ? 'Present' : 'Missing');
    
    // Check localStorage
    console.log('LocalStorage token:', localStorage.getItem('token'));
    console.log('LocalStorage user:', localStorage.getItem('user'));
    
    return result;
  } catch (error) {
    console.error('❌ Login failed:', error);
    throw error;
  }
};

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).testLoginAPI = testLoginAPI;
}
