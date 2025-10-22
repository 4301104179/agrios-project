// Test UserManagement page
export const testUserManagement = () => {
  console.log('🧪 Testing UserManagement Page...');
  
  // Check if we're on the right page
  const currentPath = window.location.pathname;
  console.log('Current path:', currentPath);
  
  if (currentPath !== '/users') {
    console.log('❌ Not on users page. Navigate to /users first.');
    return false;
  }
  
  // Check if page loads without permission error
  const errorElement = document.querySelector('[data-testid="permission-error"]');
  if (errorElement) {
    console.log('❌ Permission error still showing');
    return false;
  }
  
  // Check if main content is visible
  const mainContent = document.querySelector('h1');
  if (mainContent && mainContent.textContent?.includes('Quản lý người dùng')) {
    console.log('✅ UserManagement page loaded successfully');
    console.log('✅ No permission check blocking access');
    return true;
  }
  
  console.log('❌ Main content not found');
  return false;
};

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).testUserManagement = testUserManagement;
}
