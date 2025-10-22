import { apiClient } from './client';
import { handleApiResponse } from './responseHandler';
import type { 
  LoginRequest, 
  LoginResponse, 
  RefreshTokenRequest, 
  RefreshTokenResponse,
  User
} from './types';

class AuthService {
  private readonly basePath = '/cas/auth';

  /**
   * Login with email/username and password
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    console.log('Attempting login with:', credentials);
    
    try {
      const rawResponse = await apiClient.post<{
        success: boolean;
        message: string;
        data: {
          access_token: string;
          refresh_token: string;
          user: {
            id: string;
            name: string;
            role_permissions?: string[];
          };
          account: {
            identifier: string;
            type: string;
          };
          expires_in: string;
        };
      }>(
        `${this.basePath}/login`,
        credentials
      );
      
      console.log('Raw login response:', rawResponse);
      
      // Handle the API response format
      const response = handleApiResponse(rawResponse);
      console.log('Processed response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Login failed');
      }
      
      // Transform the API response to our expected format
      const apiData = response.data.data;
      const loginData: LoginResponse = {
        token: apiData.access_token,
        refreshToken: apiData.refresh_token,
        user: {
          id: apiData.user.id,
          email: apiData.account.identifier,
          name: apiData.user.name || apiData.account.identifier,
          role: 'super_admin', // Map to super_admin for now since this is admin account
          permissions: apiData.user.role_permissions || []
        },
        expiresIn: parseInt(apiData.expires_in) || 900
      };
      
      console.log('Processed login data:', loginData);
      
      // Store tokens in localStorage
      if (loginData.token) {
        localStorage.setItem('token', loginData.token);
      }
      if (loginData.refreshToken) {
        localStorage.setItem('refreshToken', loginData.refreshToken);
      }
      if (loginData.user) {
        localStorage.setItem('user', JSON.stringify(loginData.user));
        console.log('User data stored:', loginData.user);
      }
      
      return loginData;
    } catch (error) {
      console.error('Login API error:', error);
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      // Call logout endpoint if available
      await apiClient.post(`${this.basePath}/logout`);
    } catch (error) {
      console.warn('Logout API call failed:', error);
    } finally {
      // Clear local storage regardless of API call result
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    const response = await apiClient.post<RefreshTokenResponse>(
      `${this.basePath}/refresh`,
      { refreshToken } as RefreshTokenRequest
    );
    
    if (response.success && response.data) {
      // Update stored token
      localStorage.setItem('token', response.data.token);
    }
    
    return response.data;
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>('/user/profile');
    return response.data;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  }

  /**
   * Get stored token
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Get stored refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  /**
   * Get stored user data
   */
  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        return null;
      }
    }
    return null;
  }
}

export const authService = new AuthService();
export default authService;
