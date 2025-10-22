// Test Products API
export const testProductsAPI = async () => {
  console.log('🧪 Testing Products API...');
  
  try {
    const { productService } = await import('@/services/api/product');
    
    // Test get products
    console.log('📦 Testing getProducts...');
    const products = await productService.getProducts({ page: 1, size: 5 });
    console.log('✅ Products loaded:', products);
    
    // Test search products
    console.log('🔍 Testing searchProducts...');
    const searchResults = await productService.searchProducts('NPK', { page: 1, size: 3 });
    console.log('✅ Search results:', searchResults);
    
    // Test get product by ID (if we have products)
    if (products.items.length > 0) {
      const firstProduct = products.items[0];
      console.log('🔍 Testing getProductById...');
      const productDetail = await productService.getProductById(firstProduct.id);
      console.log('✅ Product detail:', productDetail);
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

// Test specific product operations
export const testProductOperations = async () => {
  console.log('🧪 Testing Product Operations...');
  
  try {
    const { productService } = await import('@/services/api/product');
    
    // Test create product (this might fail if not authorized)
    console.log('➕ Testing createProduct...');
    try {
      const newProduct = await productService.createProduct({
        name: 'Test Product',
        sku: 'TEST-001',
        status: 'active',
        product_type: 'simple',
        unit_of_measure: 'cái'
      });
      console.log('✅ Product created:', newProduct);
    } catch (error) {
      console.log('⚠️ Create product failed (expected if not authorized):', error.message);
    }
    
    // Test update product status
    console.log('🔄 Testing updateProductStatus...');
    try {
      const products = await productService.getProducts({ page: 1, size: 1 });
      if (products.items.length > 0) {
        const updatedProduct = await productService.updateProductStatus(
          products.items[0].id, 
          'inactive'
        );
        console.log('✅ Product status updated:', updatedProduct);
      }
    } catch (error) {
      console.log('⚠️ Update product status failed (expected if not authorized):', error.message);
    }
    
    return { success: true };
    
  } catch (error) {
    console.error('❌ Product operations test failed:', error);
    return { success: false, error: error.message };
  }
};

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).testProductsAPI = testProductsAPI;
  (window as any).testProductOperations = testProductOperations;
}
