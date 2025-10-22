import { apiClient } from './client';

class TestService {
  /**
   * Test API call with token
   */
  async testWithToken(): Promise<any> {
    try {
      console.log('🧪 Testing API call with token...');
      
      // Test a simple API call (you can change this endpoint)
      const response = await apiClient.get('/test');
      
      console.log('✅ API call successful:', response);
      return response;
    } catch (error) {
      console.error('❌ API call failed:', error);
      throw error;
    }
  }

  /**
   * Test user profile API
   */
  async testUserProfile(): Promise<any> {
    try {
      console.log('🧪 Testing user profile API...');
      
      const response = await apiClient.get('/user/profile');
      
      console.log('✅ User profile API successful:', response);
      return response;
    } catch (error) {
      console.error('❌ User profile API failed:', error);
      throw error;
    }
  }

  /**
   * Test any API endpoint
   */
  async testEndpoint(endpoint: string): Promise<any> {
    try {
      console.log(`🧪 Testing endpoint: ${endpoint}`);
      
      const response = await apiClient.get(endpoint);
      
      console.log(`✅ Endpoint ${endpoint} successful:`, response);
      return response;
    } catch (error) {
      console.error(`❌ Endpoint ${endpoint} failed:`, error);
      throw error;
    }
  }
}

export const testService = new TestService();
export default testService;
