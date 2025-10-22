import { authService } from './auth';

// Token refresh interceptor
export const setupTokenRefresh = () => {
  // This can be used to set up automatic token refresh
  // For now, we'll handle it in the auth service
};

// Request interceptor to add auth headers
export const addAuthHeader = (headers: Record<string, string>): Record<string, string> => {
  const token = authService.getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

// Response interceptor to handle token refresh
export const handleTokenRefresh = async (error: any): Promise<any> => {
  if (error.status === 401) {
    const refreshToken = authService.getRefreshToken();
    if (refreshToken) {
      try {
        await authService.refreshToken(refreshToken);
        // Retry the original request
        return true;
      } catch (refreshError) {
        // Refresh failed, redirect to login
        authService.logout();
        window.location.href = '/login';
        return false;
      }
    } else {
      // No refresh token, redirect to login
      authService.logout();
      window.location.href = '/login';
      return false;
    }
  }
  return false;
};
