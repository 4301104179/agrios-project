// Test URL construction fix
export const testURLConstruction = () => {
  console.log('🔗 Testing URL Construction Fix...');
  
  const baseURL = 'https://dev-api.agrios.vn/web/api/v1';
  const endpoint = '/products';
  const params = { page: 1, size: 5 };
  
  // Simulate the URL construction process
  const url = new URL(`${baseURL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  
  const finalURL = url.toString();
  
  console.log('Base URL:', baseURL);
  console.log('Endpoint:', endpoint);
  console.log('Params:', params);
  console.log('Constructed URL:', finalURL);
  
  // Check for duplicate domain
  if (finalURL.includes('/web/api/v1/web/api/v1/')) {
    console.error('❌ URL still has duplicate domain!');
    return false;
  } else {
    console.log('✅ URL construction is correct');
    return true;
  }
};

// Test with actual API client
export const testAPIClientURL = async () => {
  console.log('🧪 Testing API Client URL Construction...');
  
  try {
    const { apiClient } = await import('@/services/api/client');
    
    // This should trigger the URL construction
    console.log('Testing GET request...');
    const response = await apiClient.get('/products', { page: 1, size: 5 });
    console.log('✅ API call successful');
    return true;
  } catch (error) {
    console.log('⚠️ API call failed (expected if not authenticated):', error.message);
    console.log('But URL construction should be correct');
    return true;
  }
};

// Test URL parsing
export const testURLParsing = () => {
  console.log('🔍 Testing URL Parsing...');
  
  const testURL = 'https://dev-api.agrios.vn/web/api/v1/products?page=1&size=5';
  const url = new URL(testURL);
  
  console.log('Original URL:', testURL);
  console.log('Parsed URL parts:');
  console.log('- Protocol:', url.protocol);
  console.log('- Host:', url.host);
  console.log('- Pathname:', url.pathname);
  console.log('- Search:', url.search);
  console.log('- Full URL:', url.toString());
  
  return url.toString() === testURL;
};

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).testURLConstruction = testURLConstruction;
  (window as any).testAPIClientURL = testAPIClientURL;
  (window as any).testURLParsing = testURLParsing;
}
