import { apiClient } from './client';
import { handleApiResponse } from './responseHandler';
import { config } from '@/config/env';
import type { 
  LoginRequest, 
  LoginResponse, 
  RefreshTokenRequest, 
  RefreshTokenResponse,
  User,
  UserProfile,
  UserProfileResponse,
  UpdateUserProfileRequest,
  UpdateUserProfileResponse,
  Account,
  AccountListResponse,
  AccountDetail,
  AccountDetailResponse,
  UpdateAccountRequest,
  UpdateAccountResponse,
  DeleteAccountResponse,
  Role,
  RolesResponse,
  AssignRoleRequest,
  AssignRoleResponse,
  RemoveRoleRequest,
  RemoveRoleResponse,
  AccountRoles,
  AccountRolesResponse,
  Policy,
  PoliciesResponse,
  CreatePolicyRequest,
  CreatePolicyResponse,
  DeletePolicyRequest,
  DeletePolicyResponse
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
          id: apiData?.user?.id,
          email: apiData?.account?.identifier,
          name: apiData?.user?.name || apiData?.account?.identifier,
          role: 'super_admin', // Map to super_admin for now since this is admin account
          permissions: apiData?.user?.role_permissions || []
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
   * API requires:
   * - Content-Type: text/plain
   * - Authorization: Bearer {current_access_token}
   * - Body: JSON string with refresh_token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    const currentToken = this.getToken();
    if (!currentToken) {
      throw new Error('No access token available for refresh');
    }

    const url = `${config.api.baseUrl}${this.basePath}/refresh`;
    
    // Prepare request body as JSON string (API expects text/plain with JSON body)
    const requestBody = JSON.stringify({
      refresh_token: refreshToken
    });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain',
          'Authorization': `Bearer ${currentToken}`,
        },
        body: requestBody,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw {
          message: errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
          code: errorData.code || 'REFRESH_FAILED',
        };
      }

      const data = await response.json();
      
      // Handle response format (adjust based on actual API response)
      let newToken: string;
      let expiresIn: number = 900; // Default 15 minutes
      
      if (data.data) {
        // If response has data wrapper
        newToken = data.data.access_token || data.data.token;
        expiresIn = parseInt(data.data.expires_in || data.data.expiresIn) || 900;
      } else {
        // Direct response
        newToken = data.access_token || data.token;
        expiresIn = parseInt(data.expires_in || data.expiresIn) || 900;
      }

      if (!newToken) {
        throw new Error('No access token in refresh response');
      }

      // Update stored token
      localStorage.setItem('token', newToken);
      
      // Update refresh token if provided
      if (data.data?.refresh_token || data.refresh_token) {
        const newRefreshToken = data.data?.refresh_token || data.refresh_token;
        localStorage.setItem('refreshToken', newRefreshToken);
      }

      return {
        token: newToken,
        expiresIn,
      };
    } catch (error) {
      console.error('Refresh token error:', error);
      throw error;
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>('/user/profile');
    return response.data;
  }

  /**
   * Get detailed user profile from CAS accounts API
   */
  async getUserProfile(): Promise<UserProfile> {
    console.log('Fetching user profile from CAS accounts API...');
    
    try {
      const response = await apiClient.get<UserProfileResponse>('/cas/accounts/me');
      console.log('User profile response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch user profile');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  /**
   * Update user profile via CAS accounts API
   */
  async updateUserProfile(profileData: UpdateUserProfileRequest): Promise<UserProfile> {
    console.log('Updating user profile via CAS accounts API...', profileData);
    
    try {
      const response = await apiClient.put<UpdateUserProfileResponse>('/cas/accounts/me', profileData);
      console.log('Update profile response:', response);
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to update user profile');
      }
      
      // If the API returns updated data, use it; otherwise fetch fresh data
      if (response.data && response.data.data) {
        return response.data.data;
      } else {
        // Fetch updated profile data
        return await this.getUserProfile();
      }
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  /**
   * Get accounts list from CAS accounts API
   */
  async getAccountsList(page: number = 1, limit: number = 10): Promise<{
    accounts: Account[];
    pagination: {
      page: number;
      size: number;
      total: number;
      hasMore: boolean;
    };
  }> {
    console.log('Fetching accounts list from CAS accounts API...', { page, limit });
    
    try {
      const response = await apiClient.get<AccountListResponse>('/cas/accounts', {
        page: page.toString(),
        limit: limit.toString()
      });
      console.log('Accounts list response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch accounts list');
      }
      
      return {
        accounts: response.data.data.items,
        pagination: {
          page: response.data.data.page,
          size: response.data.data.size,
          total: parseInt(response.data.data.total),
          hasMore: response.data.data.has_more
        }
      };
    } catch (error) {
      console.error('Error fetching accounts list:', error);
      throw error;
    }
  }

  /**
   * Get account detail from CAS accounts API
   */
  async getAccountDetail(accountId: string): Promise<AccountDetail> {
    console.log('Fetching account detail from CAS accounts API...', { accountId });
    
    try {
      const response = await apiClient.get<AccountDetailResponse>(`/cas/accounts/${accountId}`);
      console.log('Account detail response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch account detail');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error fetching account detail:', error);
      throw error;
    }
  }

  /**
   * Update account from CAS accounts API
   */
  async updateAccount(accountId: string, updateData: UpdateAccountRequest): Promise<AccountDetail> {
    console.log('Updating account from CAS accounts API...', { accountId, updateData });
    
    try {
      const response = await apiClient.put<UpdateAccountResponse>(`/cas/accounts/${accountId}`, updateData);
      console.log('Update account response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to update account');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error updating account:', error);
      throw error;
    }
  }

  /**
   * Delete account from CAS accounts API
   */
  async deleteAccount(accountId: string): Promise<{ message: string }> {
    console.log('Deleting account from CAS accounts API...', { accountId });
    
    try {
      const response = await apiClient.delete<DeleteAccountResponse>(`/cas/accounts/${accountId}`);
      console.log('Delete account response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to delete account');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error deleting account:', error);
      throw error;
    }
  }

  /**
   * Get roles list from CAS roles API
   */
  async getRoles(): Promise<Role[]> {
    console.log('Fetching roles from CAS roles API...');
    
    try {
      const response = await apiClient.get<RolesResponse>('/cas/roles');
      console.log('Roles response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch roles');
      }
      
      return response.data.data.roles;
    } catch (error) {
      console.error('Error fetching roles:', error);
      throw error;
    }
  }

  /**
   * Assign role to account
   */
  async assignRole(assignRoleData: AssignRoleRequest): Promise<{ role: string; success: boolean }> {
    console.log('Assigning role from CAS roles API...', assignRoleData);
    
    try {
      const response = await apiClient.post<AssignRoleResponse>('/cas/roles/assign', assignRoleData);
      console.log('Assign role response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to assign role');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error assigning role:', error);
      throw error;
    }
  }

  /**
   * Remove role from account
   */
  async removeRole(removeRoleData: RemoveRoleRequest): Promise<{ role: string; success: boolean }> {
    console.log('Removing role from CAS roles API...', removeRoleData);
    
    try {
      const response = await apiClient.deleteWithBody<RemoveRoleResponse>('/cas/roles/remove', removeRoleData);
      console.log('Remove role response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to remove role');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error removing role:', error);
      throw error;
    }
  }

  /**
   * Get account roles from CAS accounts API
   */
  async getAccountRoles(accountId: string): Promise<AccountRoles> {
    console.log('Fetching account roles from CAS accounts API...', { accountId });
    
    try {
      const response = await apiClient.get<AccountRolesResponse>(`/cas/accounts/${accountId}/roles`);
      console.log('Account roles response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch account roles');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error fetching account roles:', error);
      throw error;
    }
  }

  /**
   * Get policies list from CAS policies API
   */
  async getPolicies(): Promise<Policy[]> {
    console.log('Fetching policies from CAS policies API...');
    
    try {
      const response = await apiClient.get<PoliciesResponse>('/cas/policies');
      console.log('Policies response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch policies');
      }
      
      return response.data.data.policies;
    } catch (error) {
      console.error('Error fetching policies:', error);
      throw error;
    }
  }

  /**
   * Create policy from CAS policies API
   */
  async createPolicy(policyData: CreatePolicyRequest): Promise<{ policy: Policy; success: boolean }> {
    console.log('Creating policy from CAS policies API...', policyData);
    
    try {
      const response = await apiClient.post<CreatePolicyResponse>('/cas/policies', policyData);
      console.log('Create policy response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to create policy');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error creating policy:', error);
      throw error;
    }
  }

  /**
   * Delete policy from CAS policies API
   */
  async deletePolicy(deleteData: DeletePolicyRequest): Promise<{ policy: Policy; success: boolean }> {
    console.log('Deleting policy from CAS policies API...', deleteData);
    
    try {
      const response = await apiClient.deleteWithBody<DeletePolicyResponse>('/cas/policies', deleteData);
      console.log('Delete policy response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to delete policy');
      }
      
      return response.data.data;
    } catch (error) {
      console.error('Error deleting policy:', error);
      throw error;
    }
  }

  /**
   * Handle Azure OAuth callback
   * Exchange authorization code for tokens
   */
  async handleAzureCallback(params: {
    code: string;
    redirect_uri: string;
    state: string;
  }): Promise<LoginResponse> {
    console.log('Processing Azure callback...', params);
    
    try {
      const rawResponse = await apiClient.post<{
        code: string;
        message: string;
        data: {
          access_token: string;
          refresh_token: string;
          id: string;
          name: string;
          email: string;
          phone: string;
          address: string;
          date_of_birth: string;
          gender: string;
          farmer_id: string;
          supplier_id: string;
          provider: string;
          type: string;
          token_type: string;
          expires_at: string;
          created_at: string;
          identifier: string;
          ekyc: unknown;
          roles: string[];
          role_permissions: string[];
        };
      }>(
        `/cas/auth/azure/callback`,
        params
      );
      
      console.log('Raw Azure callback response:', rawResponse);
      
      // Handle the API response format
      const response = handleApiResponse(rawResponse);
      console.log('Processed response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Azure login failed');
      }
      
      // Transform the API response to our expected format
      const apiData = response.data.data;
      
      // Calculate expires_in from expires_at timestamp
      const expiresAt = new Date(apiData.expires_at);
      const now = new Date();
      const expiresInSeconds = Math.floor((expiresAt.getTime() - now.getTime()) / 1000);
      
      const loginData: LoginResponse = {
        token: apiData.access_token,
        refreshToken: apiData.refresh_token,
        user: {
          id: apiData.id,
          email: apiData.email || '',
          name: apiData.name || '',
          role: apiData.roles && apiData.roles.length > 0 ? apiData.roles[0] : 'default',
          permissions: apiData.role_permissions || []
        },
        expiresIn: expiresInSeconds > 0 ? expiresInSeconds : 900 // Default to 15 minutes if calculation fails
      };
      
      console.log('Processed Azure login data:', loginData);
      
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
      console.error('Azure callback API error:', error);
      throw error;
    }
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
