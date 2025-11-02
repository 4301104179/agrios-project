import { apiClient } from './client';
import { handleApiResponse } from './responseHandler';
import type { ApiResponse } from './types';

// Business Unit types based on the API response
export interface BusinessUnit {
  id: string;
  code: string;
  name: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface BusinessUnitsResponse {
  code: string;
  message: string;
  data: {
    bus: BusinessUnit[];
  };
}

export interface CreateBusinessUnitRequest {
  code: string;
  name: string;
  status: string;
}

export interface UpdateBusinessUnitRequest {
  code: string;
  name: string;
  status: string;
}

export interface BusinessUnitResponse {
  code: string;
  message: string;
  data: {
    bu: BusinessUnit;
  };
}

export interface UpdateBusinessUnitResponse {
  code: string;
  message: string;
  data: {
    bu: BusinessUnit;
  };
}

// Hub/Service Station types based on the API response
export interface Hub {
  id: string;
  code: string;
  name: string;
  type: string;
  bu_id: string;
  address: string;
  latitude: number;
  longitude: number;
  phone_number: string;
  manager_name: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface HubsResponse {
  code: string;
  message: string;
  data: {
    hubs: Hub[];
  };
}

export interface CreateHubRequest {
  code: string;
  name: string;
  bu_id: number;
  address: string;
  latitude: number;
  longitude: number;
  type: string;
  manager_name: string;
  phone_number: string;
  status: string;
}

export interface UpdateHubRequest {
  code: string;
  name: string;
  bu_id: number;
  address: string;
  latitude: number;
  longitude: number;
  type: string;
  manager_name: string;
  phone_number: string;
  status: string;
}

export interface HubResponse {
  code: string;
  message: string;
  data: {
    hub: Hub;
  };
}

export interface UpdateHubResponse {
  code: string;
  message: string;
  data: {
    hub: Hub;
  };
}

class AreaService {
  private readonly basePath = '/area';

  /**
   * Get business unit by ID
   */
  async getBusinessUnitById(id: string): Promise<BusinessUnit> {
    console.log('Fetching business unit by ID from area API...', { id });
    
    try {
      const rawResponse = await apiClient.get<{
        code: string;
        message: string;
        data: {
          bu: BusinessUnit;
        };
      }>(`${this.basePath}/bus/${id}`);
      
      console.log('Raw business unit by ID response:', rawResponse);
      
      const response = handleApiResponse(rawResponse);
      console.log('Processed business unit by ID response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch business unit');
      }
      
      // Handle nested data structure: response.data.data.bu
      const data = (response.data as any).data || response.data;
      const bu = data.bu || data;
      
      if (!bu) {
        throw new Error('Invalid response format from get business unit API');
      }
      
      return bu;
    } catch (error) {
      console.error('Error fetching business unit by ID:', error);
      throw error;
    }
  }

  /**
   * Get list of business units
   */
  async getBusinessUnits(status?: 'active' | 'inactive'): Promise<BusinessUnit[]> {
    console.log('Fetching business units from area API...', { status });
    
    try {
      const params: Record<string, string> = {};
      if (status) {
        params.status = status;
      }
      
      const rawResponse = await apiClient.get<{
        code: string;
        message: string;
        data: {
          bus: BusinessUnit[];
        };
      }>(`${this.basePath}/bus`, params);
      
      console.log('Raw business units response:', rawResponse);
      
      const response = handleApiResponse(rawResponse);
      console.log('Processed business units response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch business units');
      }
      
      // Handle nested data structure: response.data.data.bus
      const data = (response.data as any).data || response.data;
      const bus = data.bus || data || [];
      
      // Ensure we return an array
      return Array.isArray(bus) ? bus : [];
    } catch (error) {
      console.error('Error fetching business units:', error);
      throw error;
    }
  }

  /**
   * Create new business unit
   */
  async createBusinessUnit(createData: CreateBusinessUnitRequest): Promise<BusinessUnit> {
    console.log('Creating business unit from area API...', createData);
    
    try {
      const rawResponse = await apiClient.post<{
        code: string;
        message: string;
        data: {
          bu: BusinessUnit;
        };
      }>(`${this.basePath}/bus`, createData);
      
      console.log('Raw create business unit response:', rawResponse);
      
      const response = handleApiResponse(rawResponse);
      console.log('Processed create business unit response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to create business unit');
      }
      
      // Handle nested data structure: response.data.data.bu
      const data = (response.data as any).data || response.data;
      const bu = data.bu || data;
      
      if (!bu) {
        throw new Error('Invalid response format from create API');
      }
      
      return bu;
    } catch (error) {
      console.error('Error creating business unit:', error);
      throw error;
    }
  }

  /**
   * Update business unit
   */
  async updateBusinessUnit(id: string, updateData: UpdateBusinessUnitRequest): Promise<BusinessUnit> {
    console.log('Updating business unit from area API...', { id, updateData });
    
    try {
      const rawResponse = await apiClient.put<{
        code: string;
        message: string;
        data: {
          bu: BusinessUnit;
        };
      }>(`${this.basePath}/bus/${id}`, updateData);
      
      console.log('Raw update business unit response:', rawResponse);
      
      const response = handleApiResponse(rawResponse);
      console.log('Processed update business unit response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to update business unit');
      }
      
      // Handle nested data structure: response.data.data.bu
      const data = (response.data as any).data || response.data;
      const bu = data.bu || data;
      
      if (!bu) {
        throw new Error('Invalid response format from update API');
      }
      
      return bu;
    } catch (error) {
      console.error('Error updating business unit:', error);
      throw error;
    }
  }

  /**
   * Get list of hubs/service stations
   * @param type - Optional hub type filter (e.g., "1" for service stations). Only added to query if provided.
   */
  async getHubs(type?: string, status?: 'active' | 'unactive'): Promise<Hub[]> {
    console.log('Fetching hubs from area API...', { type, status });
    
    try {
      const params: Record<string, string> = {};
      if (type) {
        params.type = type;
      }
      if (status) {
        params.status = status;
      }
      
      const rawResponse = await apiClient.get<{
        code: string;
        message: string;
        data: {
          hubs: Hub[];
        };
      }>(`${this.basePath}/hubs`, Object.keys(params).length > 0 ? params : undefined);
      
      console.log('Raw hubs response:', rawResponse);
      
      const response = handleApiResponse(rawResponse);
      console.log('Processed hubs response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch hubs');
      }
      
      // Handle nested data structure: response.data.data.hubs
      const data = (response.data as any).data || response.data;
      const hubs = data.hubs || data || [];
      
      // Ensure we return an array
      return Array.isArray(hubs) ? hubs : [];
    } catch (error) {
      console.error('Error fetching hubs:', error);
      throw error;
    }
  }

  /**
   * Create new hub/service station
   */
  async createHub(createData: CreateHubRequest): Promise<Hub> {
    console.log('Creating hub from area API...', createData);
    
    try {
      const rawResponse = await apiClient.post<{
        code: string;
        message: string;
        data: {
          hub: Hub;
        };
      }>(`${this.basePath}/hubs`, createData);
      
      console.log('Raw create hub response:', rawResponse);
      
      const response = handleApiResponse(rawResponse);
      console.log('Processed create hub response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to create hub');
      }
      
      // Handle nested data structure: response.data.data.hub
      const data = (response.data as any).data || response.data;
      const hub = data.hub || data;
      
      if (!hub) {
        throw new Error('Invalid response format from create hub API');
      }
      
      return hub;
    } catch (error) {
      console.error('Error creating hub:', error);
      throw error;
    }
  }

  /**
   * Update hub/service station
   */
  async updateHub(id: string, updateData: UpdateHubRequest): Promise<Hub> {
    console.log('Updating hub from area API...', { id, updateData });
    
    try {
      const rawResponse = await apiClient.put<{
        code: string;
        message: string;
        data: {
          hub: Hub;
        };
      }>(`${this.basePath}/hubs/${id}`, updateData);
      
      console.log('Raw update hub response:', rawResponse);
      
      const response = handleApiResponse(rawResponse);
      console.log('Processed update hub response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to update hub');
      }
      
      // Handle nested data structure: response.data.data.hub
      const data = (response.data as any).data || response.data;
      const hub = data.hub || data;
      
      if (!hub) {
        throw new Error('Invalid response format from update hub API');
      }
      
      return hub;
    } catch (error) {
      console.error('Error updating hub:', error);
      throw error;
    }
  }
}

export const areaService = new AreaService();
export default areaService;

