import { useState, useCallback } from 'react';
import { apiClient } from '@/services/api/client';

interface UseApiCallState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseApiCallReturn<T> extends UseApiCallState<T> {
  call: (endpoint: string, options?: RequestInit) => Promise<T | null>;
  reset: () => void;
}

export function useApiCall<T = any>(): UseApiCallReturn<T> {
  const [state, setState] = useState<UseApiCallState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const call = useCallback(async (endpoint: string, options?: RequestInit): Promise<T | null> => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const response = await apiClient.get<T>(endpoint);
      setState({ data: response.data, loading: false, error: null });
      return response.data;
    } catch (error: any) {
      const errorMessage = error.message || 'API call failed';
      setState({ data: null, loading: false, error: errorMessage });
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  return {
    ...state,
    call,
    reset,
  };
}
