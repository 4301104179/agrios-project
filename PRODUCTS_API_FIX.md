# Products API Fix

## Vấn đề đã sửa

### 1. **Duplicate Domain URL**
- **Vấn đề**: URL bị duplicate thành `https://dev-api.agrios.vn/web/api/v1/web/api/v1/products`
- **Nguyên nhân**: BaseURL đã có `/web/api/v1` nhưng có thể bị thêm thêm
- **Giải pháp**: Kiểm tra và đảm bảo URL được construct đúng

### 2. **Response Format Handling**
- **Vấn đề**: API products trả về format khác với login API
- **Login API**: `{ success: false, message: "success", data: {...} }`
- **Products API**: `{ code: "000", message: "success", data: {...} }`
- **Giải pháp**: Cập nhật `responseHandler.ts` để xử lý cả 2 format

### 3. **Loại bỏ Mock Data**
- **Vấn đề**: Vẫn sử dụng mock data khi API lỗi
- **Giải pháp**: Loại bỏ hoàn toàn mock data, chỉ sử dụng API response

## Thay đổi chính

### 1. **src/services/api/responseHandler.ts**
```typescript
export function handleApiResponse(response: any) {
  // Handle login API format: { success: false, message: "success", data: {...} }
  if (response?.success === false && response?.message === "success") {
    return { success: true, data: response.data, message: response.message };
  }
  
  // Handle products API format: { code: "000", message: "success", data: {...} }
  if (response?.code === "000" && response?.message === "success") {
    return { success: true, data: response.data, message: response.message };
  }
  
  // Handle standard success response
  if (response?.success === true) {
    return { success: true, data: response.data || response, message: response.message };
  }
  
  // Default case
  return { success: false, data: response.data || response, message: response.message || 'Unknown error' };
}
```

### 2. **src/services/api/product.ts**
```typescript
async getProducts(params?: PaginationParams): Promise<ProductsResponse> {
  console.log('Fetching products with params:', params);
  const rawResponse = await apiClient.get<{
    code: string;
    message: string;
    data: ProductsResponse;
  }>(this.basePath, params);
  
  console.log('Raw products response:', rawResponse);
  
  const response = handleApiResponse(rawResponse);
  console.log('Processed products response:', response);
  
  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch products');
  }
  
  return response.data;
}
```

### 3. **src/pages/AgriculturalSuppliesManagement.tsx**
- Loại bỏ hoàn toàn mock data
- Chỉ sử dụng API response
- Error handling tốt hơn

## Testing

### Test utilities mới

```javascript
// Browser console
testAPIURL()        // Test URL construction
testManualFetch()   // Test manual fetch với token
testProductsAPI()   // Test product service
```

### Manual testing

```javascript
// Test URL
testAPIURL();
// Should show: ✅ URL looks correct

// Test manual fetch
testManualFetch();
// Should show actual API response

// Test product service
testProductsAPI();
// Should show products data
```

## API Response Format

### Products API Response
```json
{
  "code": "000",
  "message": "success",
  "data": {
    "has_more": true,
    "items": [...],
    "page": 1,
    "size": 5,
    "total": 38
  }
}
```

### URL Construction
- **Base URL**: `https://dev-api.agrios.vn/web/api/v1`
- **Endpoint**: `/products`
- **Full URL**: `https://dev-api.agrios.vn/web/api/v1/products`
- **With params**: `https://dev-api.agrios.vn/web/api/v1/products?page=1&size=5`

## Error Handling

1. **API Errors**: Hiển thị error message, không fallback về mock data
2. **Network Errors**: Retry mechanism và user feedback
3. **Empty States**: "Không tìm thấy sản phẩm" khi API trả về empty
4. **Loading States**: Spinner và loading text

## Kết quả

- ✅ URL không còn duplicate domain
- ✅ Xử lý đúng response format của products API
- ✅ Loại bỏ hoàn toàn mock data
- ✅ Chỉ sử dụng dữ liệu thực từ API
- ✅ Error handling tốt hơn
- ✅ Debug tools để test API

## Files Modified

- `src/services/api/responseHandler.ts` - Xử lý response format
- `src/services/api/product.ts` - Product service với response handling
- `src/pages/AgriculturalSuppliesManagement.tsx` - Loại bỏ mock data
- `src/utils/testProductsAPI.ts` - Test utilities mới
- `src/main.tsx` - Import test utilities

## Next Steps

1. Test API với token thực
2. Kiểm tra pagination hoạt động đúng
3. Test search và filtering
4. Kiểm tra error handling
5. Optimize performance nếu cần
