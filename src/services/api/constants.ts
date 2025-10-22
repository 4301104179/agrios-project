// API Endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    // LOGIN: '/cas/auth/login',
    LOGIN: '/auth/login',
    LOGOUT: '/cas/auth/logout',
    REFRESH: '/cas/auth/refresh',
    PROFILE: '/user/profile',
  },
  
  // User management
  USERS: {
    BASE: '/users',
    SEARCH: '/users/search',
    PERMISSIONS: (id: string) => `/users/${id}/permissions`,
  },
  
  // Agricultural services
  AGRICULTURAL: {
    EQUIPMENT: '/agricultural/equipment',
    SUPPLIES: '/agricultural/supplies',
    SERVICES: '/agricultural/services',
    CONTRACTORS: '/agricultural/contractors',
  },
  
  // Inventory management
  INVENTORY: {
    STOCK: '/inventory/stock',
    IMPORT: '/inventory/import',
    EXPORT: '/inventory/export',
  },
  
  // Orders and requests
  ORDERS: {
    BASE: '/orders',
    REQUESTS: '/requests',
    EQUIPMENT_REQUESTS: '/requests/equipment',
    MEDICINE_REQUESTS: '/requests/medicine',
  },
  
  // Customer management
  CUSTOMERS: {
    INVESTMENT: '/customers/investment',
    POTENTIAL: '/customers/potential',
  },
  
  // System management
  SYSTEM: {
    PERMISSIONS: '/system/permissions',
    PRICE_POLICY: '/system/price-policy',
    RECONCILIATION: '/system/reconciliation',
    NEWS: '/system/news',
  },
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Lỗi kết nối mạng. Vui lòng kiểm tra kết nối internet.',
  TIMEOUT: 'Yêu cầu quá thời gian chờ. Vui lòng thử lại.',
  UNAUTHORIZED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  FORBIDDEN: 'Bạn không có quyền thực hiện hành động này.',
  NOT_FOUND: 'Không tìm thấy dữ liệu yêu cầu.',
  SERVER_ERROR: 'Lỗi máy chủ. Vui lòng thử lại sau.',
  VALIDATION_ERROR: 'Dữ liệu không hợp lệ.',
} as const;
