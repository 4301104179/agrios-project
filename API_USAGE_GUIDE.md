# API Usage Guide

## Tóm tắt

Sau khi login thành công, hệ thống sẽ:
1. ✅ Lưu token và user info vào localStorage
2. ✅ Tự động thêm token vào tất cả API calls
3. ✅ Hiển thị đầy đủ menu (không phân quyền)
4. ✅ Sẵn sàng để gọi API cho các menu khác

## Cách sử dụng API

### 1. Sử dụng API Client trực tiếp

```typescript
import { apiClient } from '@/services/api';

// GET request với token tự động
const response = await apiClient.get('/users');
console.log(response.data);

// POST request với token tự động
const response = await apiClient.post('/users', { name: 'John' });
console.log(response.data);
```

### 2. Sử dụng Hook useApiCall

```typescript
import { useApiCall } from '@/hooks/useApiCall';

function MyComponent() {
  const { data, loading, error, call } = useApiCall();
  
  const fetchUsers = async () => {
    await call('/users');
  };
  
  return (
    <div>
      {loading && <div>Loading...</div>}
      {error && <div>Error: {error}</div>}
      {data && <div>{JSON.stringify(data)}</div>}
      <button onClick={fetchUsers}>Fetch Users</button>
    </div>
  );
}
```

### 3. Sử dụng Service có sẵn

```typescript
import { userService, testService } from '@/services/api';

// Sử dụng user service
const users = await userService.getUsers();

// Test API call
await testService.testWithToken();
```

## Token Management

### Tự động thêm token
- Tất cả API calls tự động thêm `Authorization: Bearer <token>` header
- Token được lấy từ localStorage
- Không cần thêm token thủ công

### Kiểm tra token
```javascript
// Trong browser console
console.log('Token:', localStorage.getItem('token'));
console.log('User:', JSON.parse(localStorage.getItem('user')));
```

## Testing

### Test utilities có sẵn

```javascript
// Trong browser console
testMenuRendering()    // Test menu và API
testLoginAPI()         // Test login
testAPI.login()        // Test login với API thực
```

### Test API calls

```javascript
// Test bất kỳ endpoint nào
const { testService } = await import('@/services/api/test');
await testService.testEndpoint('/users');
await testService.testUserProfile();
```

## Cấu trúc API

### Base URL
```
https://dev-api.agrios.vn/web/api/v1
```

### Headers tự động
```
Authorization: Bearer <token>
Content-Type: application/json
Accept: application/json
```

### Response format
```json
{
  "success": false,
  "message": "success", 
  "data": { ... }
}
```

## Ví dụ sử dụng trong Component

```typescript
import React, { useEffect, useState } from 'react';
import { useApiCall } from '@/hooks/useApiCall';

function UsersPage() {
  const { data: users, loading, error, call } = useApiCall();
  
  useEffect(() => {
    call('/users');
  }, []);
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      <h1>Users</h1>
      {users?.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
  );
}
```

## Lưu ý

1. **Token tự động**: Không cần thêm token thủ công
2. **Error handling**: Tự động xử lý lỗi API
3. **Loading states**: Hook cung cấp loading state
4. **Type safety**: TypeScript support đầy đủ
5. **No role filtering**: Menu hiển thị đầy đủ, không phân quyền

## Troubleshooting

### Token không được gửi
- Kiểm tra localStorage có token không
- Kiểm tra console logs
- Restart app nếu cần

### API call bị lỗi
- Kiểm tra endpoint có đúng không
- Kiểm tra token có hợp lệ không
- Kiểm tra network tab trong DevTools

### Menu không hiển thị
- Kiểm tra user data trong localStorage
- Kiểm tra console logs
- Refresh page
