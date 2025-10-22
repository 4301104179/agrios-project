# Environment Setup Guide

## Cách tạo file environment

### 1. Tạo file `.env` trong root directory

Copy file example và tạo file `.env`:

```bash
# Copy file example
cp src/config/env.example .env

# Hoặc tạo file .env.local
cp src/config/env.local .env.local
```

### 2. Nội dung file `.env`

```env
# API Configuration
VITE_API_BASE_URL=https://dev-api.agrios.vn/web/api/v1
VITE_API_TIMEOUT=10000

# Environment
VITE_NODE_ENV=development

# App Configuration
VITE_APP_NAME=Agriculture Center
VITE_APP_VERSION=1.0.0

# Database Configuration (if needed)
# VITE_DB_HOST=localhost
# VITE_DB_PORT=5432
# VITE_DB_NAME=agrios_db

# External Services
# VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
# VITE_FIREBASE_API_KEY=your_firebase_api_key

# Feature Flags
# VITE_ENABLE_ANALYTICS=false
# VITE_ENABLE_DEBUG_MODE=true
```

### 3. Các biến environment quan trọng

| Biến | Mô tả | Giá trị mặc định |
|------|-------|------------------|
| `VITE_API_BASE_URL` | URL gốc của API | `https://dev-api.agrios.vn/web/api/v1` |
| `VITE_API_TIMEOUT` | Timeout cho API calls (ms) | `10000` |
| `VITE_NODE_ENV` | Môi trường chạy | `development` |
| `VITE_APP_NAME` | Tên ứng dụng | `Agriculture Center` |
| `VITE_APP_VERSION` | Phiên bản ứng dụng | `1.0.0` |

### 4. Cấu hình cho các môi trường khác nhau

#### Development
```env
VITE_API_BASE_URL=https://dev-api.agrios.vn/web/api/v1
VITE_NODE_ENV=development
VITE_ENABLE_DEBUG_MODE=true
```

#### Staging
```env
VITE_API_BASE_URL=https://staging-api.agrios.vn/web/api/v1
VITE_NODE_ENV=staging
VITE_ENABLE_DEBUG_MODE=false
```

#### Production
```env
VITE_API_BASE_URL=https://api.agrios.vn/web/api/v1
VITE_NODE_ENV=production
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG_MODE=false
```

### 5. Sử dụng trong code

```typescript
import { config } from '@/config/env';

// Sử dụng các biến environment
console.log('API URL:', config.api.baseUrl);
console.log('App Name:', config.app.name);
console.log('Environment:', config.app.environment);
```

### 6. Lưu ý quan trọng

1. **Không commit file `.env`**: File `.env` chứa thông tin nhạy cảm, không nên commit vào git
2. **Sử dụng `.env.example`**: File này chứa template cho các biến environment
3. **Prefix `VITE_`**: Chỉ các biến có prefix `VITE_` mới được expose ra client-side
4. **Restart dev server**: Sau khi thay đổi `.env`, cần restart dev server

### 7. Troubleshooting

#### Biến environment không được load
- Kiểm tra prefix `VITE_`
- Restart dev server
- Kiểm tra file `.env` có đúng vị trí không

#### API calls bị lỗi
- Kiểm tra `VITE_API_BASE_URL` có đúng không
- Kiểm tra network connection
- Kiểm tra CORS settings

### 8. File structure

```
project-root/
├── .env                    # Local environment (không commit)
├── .env.example           # Template cho environment
├── .env.local            # Local override (không commit)
├── .env.development      # Development environment
├── .env.staging          # Staging environment
├── .env.production       # Production environment
└── src/config/
    ├── env.ts            # Environment config loader
    ├── env.example       # Example file
    └── env.local         # Local example
```
