// Common API types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Auth types
export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
  };
  expiresIn: number;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  token: string;
  refreshToken?: string;
  expiresIn: number;
}

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

// User Profile types for detailed account information
export interface FarmerInfo {
  cbnv?: string;
  chuong_trinh_dau_tu?: string;
  dt_canh_tac?: number;
  is_actived?: boolean;
  is_ekyced?: boolean;
  kenh_hop_tac_nn?: string;
  kv_canh_tac?: string;
  kv_dau_tu?: string;
  loai_cay_trong?: string;
  loai_hinh?: string;
  loai_kh?: string;
  ma_kh?: string;
}

export interface SupplierInfo {
  [key: string]: any;
}

export interface UserProfile {
  id: string;
  identifier: string;
  type: string;
  provider: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  // User fields at top level (flat structure from API)
  name: string;
  email: string;
  phone: string;
  address: string;
  gender: string;
  date_of_birth: string;
  ekyc: string | null;
  farmer_id: string;
  supplier_id: string;
  // Nested objects for compatibility
  farmer: FarmerInfo | null;
  supplier: SupplierInfo | null;
  // Optional nested user object for backward compatibility
  user?: {
    id: string;
    account_id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    gender: string;
    date_of_birth: string;
  };
}

export interface UserProfileResponse {
  code: string;
  message: string;
  data: UserProfile;
}

// Update User Profile types
export interface UpdateUserProfileRequest {
  farmer?: FarmerInfo;
  supplier?: SupplierInfo;
  user: {
    address?: string;
    date_of_birth?: string;
    email?: string;
    gender?: string;
    name?: string;
    phone?: string;
  };
}

export interface UpdateUserProfileResponse {
  code: string;
  message: string;
  data?: UserProfile;
}

// Account List types for user management
export interface Account {
  id: string;
  identifier: string;
  type: string;
  provider: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface AccountListResponse {
  code: string;
  message: string;
  data: {
    has_more: boolean;
    items: Account[];
    page: number;
    size: number;
    total: string;
  };
}

// Account Detail types
export interface AccountDetail {
  id: string;
  identifier: string;
  type: string;
  provider: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  farmer: FarmerInfo | null;
  supplier: SupplierInfo | null;
  user: {
    id: string;
    account_id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    gender: string;
    date_of_birth: string;
  };
}

export interface AccountDetailResponse {
  code: string;
  message: string;
  data: AccountDetail;
}

// Update Account types
export interface UpdateAccountRequest {
  farmer: FarmerInfo | null;
  supplier: SupplierInfo | null;
  user: {
    address: string;
    date_of_birth: string;
    email: string;
    gender: string;
    name: string;
    phone: string;
  };
}

export interface UpdateAccountResponse {
  code: string;
  message: string;
  data: AccountDetail;
}

// Delete Account types
export interface DeleteAccountResponse {
  code: string;
  message: string;
  data: {
    message: string;
  };
}

// Role types
export interface Role {
  name: string;
  description: string;
  account_count: number;
  policy_count: number;
}

export interface RolesResponse {
  code: string;
  message: string;
  data: {
    roles: Role[];
  };
}

// Assign Role types
export interface AssignRoleRequest {
  role: string;
  account_id: string;
}

export interface AssignRoleResponse {
  code: string;
  message: string;
  data: {
    role: string;
    success: boolean;
  };
}

// Remove Role types
export interface RemoveRoleRequest {
  role: string;
  account_id: string;
}

export interface RemoveRoleResponse {
  code: string;
  message: string;
  data: {
    role: string;
    success: boolean;
  };
}

// Get Account Roles types
export interface AccountRoles {
  account_id: string;
  roles: string[];
}

export interface AccountRolesResponse {
  code: string;
  message: string;
  data: AccountRoles;
}

// Policy types
export interface Policy {
  id: string;
  role: string;
  resource: string;
  action: string;
}

export interface PoliciesResponse {
  code: string;
  message: string;
  data: {
    policies: Policy[];
  };
}

// Create Policy types
export interface CreatePolicyRequest {
  role: string;
  resource: string;
  action: string;
}

export interface CreatePolicyResponse {
  code: string;
  message: string;
  data: {
    policy: Policy;
    success: boolean;
  };
}

// Delete Policy types
export interface DeletePolicyRequest {
  id: string;
}

export interface DeletePolicyResponse {
  code: string;
  message: string;
  data: {
    policy: Policy;
    success: boolean;
  };
}

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  role: string;
  permissions?: string[];
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: string;
  permissions?: string[];
}
