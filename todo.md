# Website Admin Quản Trị Nông Nghiệp - TODO

## Mục tiêu
Xây dựng website admin để quản trị hệ thống bán vật tư, thiết bị, thuốc và thuê dịch vụ nông nghiệp với:
- Hệ thống đăng nhập
- Quản lý admin (Super Admin và User)
- Màu sắc theo logo Global Mind Agriculture (xanh lá cây)

## Danh sách file cần tạo/sửa đổi:

### 1. **index.html** - Cập nhật title và meta
- Thay đổi title thành "Admin - Global Mind Agriculture"
- Cập nhật description

### 2. **src/App.tsx** - Cập nhật routing
- Thêm routes cho login, dashboard, user management
- Thêm authentication context

### 3. **src/pages/Login.tsx** - Trang đăng nhập
- Form đăng nhập với email/password
- Validation
- Xử lý authentication
- UI theo màu sắc logo

### 4. **src/pages/Dashboard.tsx** - Trang dashboard chính
- Layout admin với sidebar
- Header với thông tin user
- Overview statistics
- Navigation menu

### 5. **src/pages/UserManagement.tsx** - Quản lý người dùng
- Danh sách users (Super Admin, User)
- Thêm/sửa/xóa user
- Phân quyền
- Table với pagination

### 6. **src/components/Layout/AdminLayout.tsx** - Layout chung
- Sidebar navigation
- Header với user info và logout
- Responsive design

### 7. **src/contexts/AuthContext.tsx** - Context xác thực
- Quản lý trạng thái đăng nhập
- User roles (super_admin, user)
- Login/logout functions

### 8. **src/lib/auth.ts** - Utilities cho authentication
- Mock authentication functions
- Role checking utilities
- Local storage management

## Màu sắc chính (từ logo):
- Primary: #4CAF50 (xanh lá chính)
- Secondary: #8BC34A (xanh lá nhạt)
- Accent: #2E7D32 (xanh đậm)
- Background: #F1F8E9 (nền nhạt)

## Tính năng chính:
1. Đăng nhập với email/password
2. Dashboard với thống kê tổng quan
3. Quản lý users (CRUD)
4. Phân quyền Super Admin vs User
5. Responsive design