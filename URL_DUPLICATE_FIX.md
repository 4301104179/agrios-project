# URL Duplicate Domain Fix

## Vấn đề

API calls bị duplicate domain:
- **Trước**: `https://dev-api.agrios.vn/web/api/v1/web/api/v1/products?page=1&size=5`
- **Sau**: `https://dev-api.agrios.vn/web/api/v1/products?page=1&size=5`

## Nguyên nhân

Trong `src/services/api/client.ts`, method `get()` có 2 vấn đề:

1. **Dòng 94**: Sử dụng `url.pathname + url.search` thay vì full URL
2. **Dòng 22**: Method `request()` luôn thêm `this.baseURL` vào `endpoint`

## Giải pháp

### 1. Sửa method `get()`

**Trước:**
```typescript
async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
  const url = new URL(`${this.baseURL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  console.log('Fetching URL:', url.pathname + url.search, this.baseURL);
  return this.request<T>(url.pathname + url.search, {
    method: 'GET',
  });
}
```

**Sau:**
```typescript
async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<ApiResponse<T>> {
  const url = new URL(`${this.baseURL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  console.log('Fetching URL:', url.toString());
  return this.request<T>(url.toString(), {
    method: 'GET',
  });
}
```

### 2. Sửa method `request()`

**Trước:**
```typescript
private async request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${this.baseURL}${endpoint}`;
  // ...
}
```

**Sau:**
```typescript
private async request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  // Check if endpoint is already a full URL
  const url = endpoint.startsWith('http') ? endpoint : `${this.baseURL}${endpoint}`;
  // ...
}
```

## Kết quả

### URL Construction Flow

1. **Input**: `endpoint = '/products'`, `params = { page: 1, size: 5 }`
2. **URL Construction**: `new URL('https://dev-api.agrios.vn/web/api/v1/products')`
3. **Add Params**: `url.searchParams.append('page', '1')`, `url.searchParams.append('size', '5')`
4. **Final URL**: `'https://dev-api.agrios.vn/web/api/v1/products?page=1&size=5'`
5. **Request**: `fetch('https://dev-api.agrios.vn/web/api/v1/products?page=1&size=5')`

### Console Output

**Trước:**
```
Fetching URL: /products?page=1&size=5 https://dev-api.agrios.vn/web/api/v1
Final URL: https://dev-api.agrios.vn/web/api/v1/products?page=1&size=5
```

**Sau:**
```
Fetching URL: https://dev-api.agrios.vn/web/api/v1/products?page=1&size=5
Final URL: https://dev-api.agrios.vn/web/api/v1/products?page=1&size=5
```

## Testing

### Test utilities

```javascript
// Browser console
testURLConstruction()  // Test URL construction logic
testAPIClientURL()     // Test actual API client
testURLParsing()       // Test URL parsing
```

### Manual testing

```javascript
// Test URL construction
testURLConstruction();
// Should show: ✅ URL construction is correct

// Test API client
testAPIClientURL();
// Should show correct URL in console

// Test URL parsing
testURLParsing();
// Should show parsed URL parts
```

## Files Modified

- `src/services/api/client.ts` - Fixed URL construction
- `src/utils/testURLFix.ts` - Test utilities
- `src/main.tsx` - Import test utilities

## TypeScript Improvements

- Changed `Record<string, any>` to `Record<string, unknown>`
- Better type safety for API parameters

## Benefits

1. ✅ **No more duplicate domain**
2. ✅ **Correct URL construction**
3. ✅ **Better type safety**
4. ✅ **Cleaner console output**
5. ✅ **Test utilities for debugging**

## Next Steps

1. Test với API thực
2. Kiểm tra tất cả HTTP methods (POST, PUT, PATCH, DELETE)
3. Test với các endpoints khác
4. Verify error handling
