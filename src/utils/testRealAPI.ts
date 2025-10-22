// Test with real API response format
export const testRealAPIResponse = () => {
  const mockResponse = {
    "success": false,
    "message": "success",
    "data": {
      "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoyMCwiYWNjb3VudF9pZCI6MjAsIm5hbWUiOiIiLCJhY2NvdW50X3R5cGUiOiJlbWFpbCIsInJvbGVzIjpbImRlZmF1bHQiXSwicm9sZV9wZXJtaXNzaW9ucyI6W10sInR5cGUiOiJhY2Nlc3MiLCJleHAiOjE3NjExMTQyMDYsIm5iZiI6MTc2MTExMzMwNiwiaWF0IjoxNzYxMTEzMzA2LCJqdGkiOiI4MWY3MmEwOS03ZDhhLTQ3MDktODFhYy1hMTY5ODVhYTdkZjAifQ.7R49PKysFMuAfI_db0khx03HAIj5hlDSTxj_xM-CTYg",
      "account": {
        "created_at": "2025-10-22T04:29:37.460566Z",
        "id": "20",
        "identifier": "admin@agriculture.com",
        "type": "email"
      },
      "expires_at": "2025-10-22T06:23:26Z",
      "expires_in": "900",
      "refresh_token": "3260f5868f6c51b31885d117a87b17d47366aebb235e3ea23ad6cbfc968452d6",
      "token_type": "Bearer",
      "user": {
        "created_at": "2025-10-22T04:29:37.458695Z",
        "date_of_birth": "",
        "gender": "",
        "id": "20",
        "name": "",
        "updated_at": "2025-10-22T04:29:37.458695Z"
      }
    }
  };

  console.log('🧪 Testing with real API response format...');
  console.log('Mock response:', mockResponse);

  // Test response handler
  const { handleApiResponse } = require('@/services/api/responseHandler');
  const processed = handleApiResponse(mockResponse);
  console.log('Processed response:', processed);

  // Test user data transformation
  if (processed.success && processed.data) {
    const apiData = processed.data;
    const userData = {
      id: apiData.user.id,
      email: apiData.account.identifier,
      name: apiData.user.name || apiData.account.identifier,
      role: apiData.account.type || 'user',
      permissions: apiData.user.role_permissions || []
    };
    console.log('Transformed user data:', userData);
  }

  return processed;
};

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).testRealAPIResponse = testRealAPIResponse;
}
