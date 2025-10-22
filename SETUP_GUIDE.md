# 🚀 Setup Guide - Agriculture Center

## Quick Start

### 1. Clone và cài đặt dependencies

```bash
# Clone repository
git clone <repository-url>
cd agrios-project

# Cài đặt dependencies
npm install
# hoặc
pnpm install
# hoặc
yarn install
```

### 2. Setup Environment Variables

#### Cách 1: Sử dụng script tự động (Khuyến nghị)

```bash
# Chạy script setup environment
npm run setup-env

# Hoặc trên Windows
npm run setup-env:win
```

#### Cách 2: Setup thủ công

```bash
# Copy file example
cp src/config/env.example .env

# Hoặc tạo file .env.local
cp src/config/env.local .env.local
```

### 3. Cấu hình API

Mở file `.env` và cập nhật các giá trị:

```env
# API Configuration
VITE_API_BASE_URL=https://dev-api.agrios.vn/web/api/v1
VITE_API_TIMEOUT=10000

# Environment
VITE_NODE_ENV=development

# App Configuration
VITE_APP_NAME=Agriculture Center
VITE_APP_VERSION=1.0.0
```

### 4. Chạy ứng dụng

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Cấu trúc Project

```
agrios-project/
├── .env                    # Environment variables (tự tạo)
├── .env.example           # Environment template
├── .env.local            # Local environment override
├── src/
│   ├── config/
│   │   ├── env.ts        # Environment config loader
│   │   ├── env.example   # Environment template
│   │   └── env.local     # Local environment template
│   ├── services/
│   │   └── api/          # API services
│   ├── hooks/            # Custom hooks
│   ├── components/       # UI components
│   ├── pages/           # Page components
│   └── contexts/        # React contexts
├── scripts/
│   ├── setup-env.js     # Environment setup script
│   └── setup-env.bat    # Windows setup script
└── docs/                # Documentation
```

## 🔧 Environment Variables

| Biến | Mô tả | Giá trị mặc định |
|------|-------|------------------|
| `VITE_API_BASE_URL` | URL gốc của API | `https://dev-api.agrios.vn/web/api/v1` |
| `VITE_API_TIMEOUT` | Timeout cho API calls (ms) | `10000` |
| `VITE_NODE_ENV` | Môi trường chạy | `development` |
| `VITE_APP_NAME` | Tên ứng dụng | `Agriculture Center` |
| `VITE_APP_VERSION` | Phiên bản ứng dụng | `1.0.0` |

## 🌐 API Integration

### Login API
- **Endpoint**: `POST /cas/auth/login`
- **Request**:
  ```json
  {
    "identifier": "admin@agriculture.com",
    "password": "Admin123"
  }
  ```

### Test API
Trong development mode, có thể test API từ browser console:

```javascript
// Test login
await testAPI.login();

// Test logout
await testAPI.logout();
```

## 🛠️ Development

### Thêm API Service mới

1. Tạo file service trong `src/services/api/`
2. Export service trong `src/services/api/index.ts`
3. Thêm types trong `src/services/api/types.ts`

Ví dụ:

```typescript
// src/services/api/product.ts
import { apiClient } from './client';

class ProductService {
  async getProducts() {
    return apiClient.get('/products');
  }
}

export const productService = new ProductService();
```

### Sử dụng trong Component

```typescript
import { useApi } from '@/hooks/useApi';
import { productService } from '@/services/api';

function ProductList() {
  const { data, loading, error, execute } = useApi(productService.getProducts);
  
  useEffect(() => {
    execute();
  }, []);
  
  return (
    <div>
      {loading && <div>Loading...</div>}
      {error && <div>Error: {error}</div>}
      {data && <div>{/* Render data */}</div>}
    </div>
  );
}
```

## 🐛 Troubleshooting

### Environment Variables không load
- Kiểm tra prefix `VITE_`
- Restart dev server
- Kiểm tra file `.env` có đúng vị trí không

### API calls bị lỗi
- Kiểm tra `VITE_API_BASE_URL` có đúng không
- Kiểm tra network connection
- Kiểm tra CORS settings

### Build errors
- Kiểm tra TypeScript errors: `npm run lint`
- Kiểm tra dependencies: `npm install`

## 📚 Documentation

- [API Integration Summary](./API_INTEGRATION_SUMMARY.md)
- [Environment Setup Guide](./ENVIRONMENT_SETUP.md)
- [API Services Documentation](./src/services/README.md)

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Tạo Pull Request

## 📄 License

This project is licensed under the MIT License.
