# API Services Structure

Cấu trúc API services được tổ chức để dễ dàng mở rộng và tái sử dụng.

## Cấu trúc thư mục

```
src/services/
├── api/
│   ├── client.ts          # API client chính với fetch
│   ├── types.ts           # TypeScript types cho API
│   ├── constants.ts       # Constants và endpoints
│   ├── interceptors.ts    # Request/Response interceptors
│   ├── auth.ts           # Authentication service
│   ├── user.ts           # User management service
│   └── index.ts          # Export tất cả services
└── README.md             # Hướng dẫn này
```

## Cách sử dụng

### 1. Import API client

```typescript
import { apiClient } from '@/services/api';
import { authService, userService } from '@/services/api';
```

### 2. Sử dụng trong components

```typescript
import { useApi } from '@/hooks/useApi';
import { userService } from '@/services/api';

function UserList() {
  const { data: users, loading, error, execute } = useApi(userService.getUsers);
  
  useEffect(() => {
    execute({ page: 1, limit: 10 });
  }, []);
  
  return (
    <div>
      {loading && <div>Loading...</div>}
      {error && <div>Error: {error}</div>}
      {users && (
        <ul>
          {users.data.map(user => (
            <li key={user.id}>{user.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### 3. Sử dụng authentication

```typescript
import { useAuth } from '@/hooks/useAuth';

function ProtectedComponent() {
  const { user, hasPermission, logout } = useAuth();
  
  if (!user) return <div>Please login</div>;
  
  return (
    <div>
      <h1>Welcome {user.name}</h1>
      {hasPermission('admin') && (
        <button>Admin Action</button>
      )}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## Thêm service mới

1. Tạo file service mới trong `src/services/api/`
2. Export service trong `src/services/api/index.ts`
3. Thêm types nếu cần trong `src/services/api/types.ts`

Ví dụ:

```typescript
// src/services/api/product.ts
import { apiClient } from './client';
import type { Product } from './types';

class ProductService {
  private readonly basePath = '/products';
  
  async getProducts(): Promise<Product[]> {
    const response = await apiClient.get<Product[]>(this.basePath);
    return response.data;
  }
}

export const productService = new ProductService();
```

## Environment Variables

Tạo file `.env.local` trong root directory:

```env
VITE_API_BASE_URL=https://dev-api.agrios.vn/web/api/v1
VITE_API_TIMEOUT=10000
VITE_NODE_ENV=development
```

## Error Handling

API client tự động xử lý:
- Network errors
- Timeout errors
- HTTP status errors
- Token refresh (401 errors)

## Authentication Flow

1. User login → `authService.login()`
2. Token được lưu trong localStorage
3. Mỗi request tự động thêm Authorization header
4. Token hết hạn → tự động refresh hoặc redirect login
