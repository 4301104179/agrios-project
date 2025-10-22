// Test Products API with correct URL
export const testProductsAPI = async () => {
  console.log('🧪 Testing Products API with correct URL...');
  
  try {
    const { productService } = await import('@/services/api/product');
    
    // Test get products
    console.log('📦 Testing getProducts...');
    const products = await productService.getProducts({ page: 1, size: 5 });
    console.log('✅ Products loaded successfully:', products);
    console.log('Total products:', products.total);
    console.log('Has more:', products.has_more);
    console.log('Items count:', products.items.length);
    
    if (products.items.length > 0) {
      console.log('First product:', products.items[0]);
    }
    
    return {
      success: true,
      products: products.items,
      total: products.total,
      hasMore: products.has_more
    };
    
  } catch (error) {
    console.error('❌ Products API test failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Test API URL construction
export const testAPIURL = () => {
  console.log('🔗 Testing API URL construction...');
  
  const baseURL = import.meta.env.VITE_API_BASE_URL || 'https://dev-api.agrios.vn/web/api/v1';
  const endpoint = '/products';
  const fullURL = `${baseURL}${endpoint}`;
  
  console.log('Base URL:', baseURL);
  console.log('Endpoint:', endpoint);
  console.log('Full URL:', fullURL);
  
  // Check if URL is correct (no duplicate)
  if (fullURL.includes('/web/api/v1/web/api/v1/')) {
    console.error('❌ URL has duplicate domain!');
    return false;
  } else {
    console.log('✅ URL looks correct');
    return true;
  }
};

// Test with manual fetch
export const testManualFetch = async () => {
  console.log('🌐 Testing manual fetch...');
  
  try {
    const token = localStorage.getItem('token');
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'https://dev-api.agrios.vn/web/api/v1';
    const url = `${baseURL}/products?page=1&size=5`;
    
    console.log('Fetching URL:', url);
    console.log('Using token:', token ? token.substring(0, 20) + '...' : 'None');
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    const data = await response.json();
    console.log('Response data:', data);
    
    return {
      success: response.ok,
      status: response.status,
      data: data
    };
    
  } catch (error) {
    console.error('❌ Manual fetch failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).testProductsAPI = testProductsAPI;
  (window as any).testAPIURL = testAPIURL;
  (window as any).testManualFetch = testManualFetch;
}
