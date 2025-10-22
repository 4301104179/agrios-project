import { apiClient } from './client';
import type { 
  User, 
  CreateUserRequest, 
  UpdateUserRequest, 
  PaginationParams, 
  PaginatedResponse 
} from './types';

class UserService {
  private readonly basePath = '/users';

  /**
   * Get all users with pagination
   */
  async getUsers(params?: PaginationParams): Promise<PaginatedResponse<User>> {
    const response = await apiClient.get<PaginatedResponse<User>>(this.basePath, params);
    return response.data;
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User> {
    const response = await apiClient.get<User>(`${this.basePath}/${id}`);
    return response.data;
  }

  /**
   * Create new user
   */
  async createUser(userData: CreateUserRequest): Promise<User> {
    const response = await apiClient.post<User>(this.basePath, userData);
    return response.data;
  }

  /**
   * Update user
   */
  async updateUser(id: string, userData: UpdateUserRequest): Promise<User> {
    const response = await apiClient.put<User>(`${this.basePath}/${id}`, userData);
    return response.data;
  }

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<void> {
    await apiClient.delete(`${this.basePath}/${id}`);
  }

  /**
   * Search users
   */
  async searchUsers(query: string, params?: PaginationParams): Promise<PaginatedResponse<User>> {
    const searchParams = {
      ...params,
      q: query,
    };
    const response = await apiClient.get<PaginatedResponse<User>>(`${this.basePath}/search`, searchParams);
    return response.data;
  }

  /**
   * Get user permissions
   */
  async getUserPermissions(userId: string): Promise<string[]> {
    const response = await apiClient.get<string[]>(`${this.basePath}/${userId}/permissions`);
    return response.data;
  }

  /**
   * Update user permissions
   */
  async updateUserPermissions(userId: string, permissions: string[]): Promise<void> {
    await apiClient.put(`${this.basePath}/${userId}/permissions`, { permissions });
  }
}

export const userService = new UserService();
export default userService;
