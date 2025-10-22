# Products API Integration

## Tóm tắt

Đã tích hợp thành công API `/products` vào trang Quản lý vật tư nông nghiệp với đầy đủ tính năng:

### ✅ **Đã hoàn thành:**

1. **API Service**:
   - `src/services/api/product.ts` - Service chính cho products
   - Hỗ trợ đầy đủ CRUD operations
   - TypeScript types đầy đủ

2. **Tích hợp vào UI**:
   - Loading states và error handling
   - Debounced search (500ms delay)
   - Pagination từ API
   - Filtering theo category và status
   - Fallback về mock data khi API lỗi

3. **Tính năng**:
   - ✅ Load danh sách sản phẩm từ API
   - ✅ Search sản phẩm với debounce
   - ✅ Pagination server-side
   - ✅ Filter theo danh mục và trạng thái
   - ✅ Hiển thị chi tiết sản phẩm
   - ✅ Loading và error states

## API Endpoints

### GET /products
```bash
curl --location '{base_url}/products' \
--header 'Authorization: Bearer {token}'
```

**Response format:**
```json
{
  "code": "000",
  "message": "success", 
  "data": {
    "has_more": true,
    "items": [...],
    "page": 15,
    "size": 0,
    "total": 38
  }
}
```

### Supported Parameters
- `page`: Số trang (default: 1)
- `size`: Số items per page (default: 5)
- `q`: Search query
- `category_id`: Filter theo category
- `status`: Filter theo status

## Cách sử dụng

### 1. Sử dụng ProductService

```typescript
import { productService } from '@/services/api';

// Get all products
const products = await productService.getProducts({ page: 1, size: 10 });

// Search products
const searchResults = await productService.searchProducts('NPK');

// Get product by ID
const product = await productService.getProductById('123');

// Create product
const newProduct = await productService.createProduct({
  name: 'New Product',
  sku: 'SKU-001',
  status: 'active'
});
```

### 2. Sử dụng trong Component

```typescript
import { useApiCall } from '@/hooks/useApiCall';

function MyComponent() {
  const { data: products, loading, error, call } = useApiCall();
  
  useEffect(() => {
    call('/products');
  }, []);
  
  return (
    <div>
      {loading && <div>Loading...</div>}
      {error && <div>Error: {error}</div>}
      {products?.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  );
}
```

## Testing

### Test utilities có sẵn

```javascript
// Browser console
testProductsAPI()        // Test basic API calls
testProductOperations()  // Test CRUD operations
```

### Manual testing

```javascript
// Test get products
const { productService } = await import('@/services/api/product');
const products = await productService.getProducts({ page: 1, size: 5 });
console.log('Products:', products);

// Test search
const searchResults = await productService.searchProducts('NPK');
console.log('Search results:', searchResults);
```

## Cấu trúc dữ liệu

### Product Interface
```typescript
interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  status: 'active' | 'inactive';
  product_type: 'simple' | 'seedling';
  unit_of_measure: string;
  thumbnail: string;
  category: ProductCategory;
  details: ProductDetails;
  price_retail: ProductPrice;
  images: ProductImage[];
  // ... other fields
}
```

### ProductCategory Interface
```typescript
interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  thumbnail_url: string;
  is_active: boolean;
  // ... other fields
}
```

## Error Handling

1. **API Errors**: Hiển thị error message và fallback về mock data
2. **Loading States**: Spinner và loading text
3. **Network Errors**: Retry mechanism và user feedback
4. **Empty States**: "Không tìm thấy sản phẩm" với clear filters button

## Performance

1. **Debounced Search**: 500ms delay để tránh quá nhiều API calls
2. **Pagination**: Server-side pagination để giảm data transfer
3. **Caching**: Có thể implement caching cho better performance
4. **Loading States**: Smooth UX với loading indicators

## Next Steps

1. **Caching**: Implement React Query hoặc SWR cho caching
2. **Optimistic Updates**: Update UI trước khi API response
3. **Infinite Scroll**: Thay thế pagination bằng infinite scroll
4. **Real-time Updates**: WebSocket cho real-time updates
5. **Image Optimization**: Lazy loading và image optimization

## Files Modified

- `src/services/api/product.ts` - Product API service
- `src/pages/AgriculturalSuppliesManagement.tsx` - Main component
- `src/services/api/index.ts` - Export product service
- `src/utils/testProducts.ts` - Test utilities
- `src/main.tsx` - Import test utilities

## Dependencies

- `@/services/api/client` - Base API client
- `@/services/api/types` - TypeScript types
- React hooks: `useState`, `useEffect`, `useCallback`
- UI components: Cards, Tables, Pagination, etc.
