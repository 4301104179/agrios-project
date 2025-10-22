# Docker Setup cho Agrios Admin

## Cách sử dụng siêu đơn giản

### 1. Build và chạy

```bash
# Build image
docker build -t agrios-admin .

# Chạy container
docker run -p 3000:3000 agrios-admin
```

Truy cập: http://localhost:3000

### 2. Hoặc dùng Docker Compose

```bash
# Chạy ứng dụng
docker-compose up --build

# Dừng ứng dụng
docker-compose down
```

## Cấu trúc siêu đơn giản

- **Dockerfile**: Chỉ dùng Node.js + serve package
- **docker-compose.yml**: Chạy container dễ dàng
- **Không cần nginx.conf** ❌

## Lưu ý

- Sử dụng pnpm để install dependencies
- Build với Vite
- Serve static files bằng `serve` package (Node.js)
- Hỗ trợ React Router (SPA routing)
- Nhẹ hơn, đơn giản hơn nginx
