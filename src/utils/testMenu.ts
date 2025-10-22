// Test menu rendering and API calls
export const testMenuRendering = async () => {
  console.log('🧪 Testing Menu Rendering and API...');
  
  // Check if user is logged in
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      console.log('✅ User found in localStorage:', user);
      console.log('User role:', user.role);
      console.log('User permissions:', user.permissions);
    } catch (error) {
      console.error('❌ Error parsing user data:', error);
    }
  } else {
    console.log('❌ No user data in localStorage');
  }
  
  // Check token
  const token = localStorage.getItem('token');
  console.log('Token present:', !!token);
  console.log('Token value:', token ? token.substring(0, 20) + '...' : 'None');
  
  // Check if we're on the right page
  console.log('Current URL:', window.location.href);
  console.log('Current pathname:', window.location.pathname);
  
  // Test API call with token
  if (token) {
    try {
      const { testService } = await import('@/services/api/test');
      console.log('🧪 Testing API call with token...');
      await testService.testUserProfile();
    } catch (error) {
      console.log('API test failed (this is normal if endpoint doesn\'t exist):', error);
    }
  }
  
  return {
    user: userStr ? JSON.parse(userStr) : null,
    token: !!token,
    url: window.location.href
  };
};

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).testMenuRendering = testMenuRendering;
}
