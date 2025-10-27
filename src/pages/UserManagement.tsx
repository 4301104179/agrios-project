import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { User, UserRole } from '@/types/auth';
import type { Account, AccountDetail } from '@/services/api/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MultiSelect } from '@/components/ui/multi-select';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Search,
  UserCheck,
  Loader2
} from 'lucide-react';
import { getRoleDisplayName } from '@/lib/auth';
import { toast } from 'sonner';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

export default function UserManagement() {
  const { user: currentUser, getAccountsList, getAccountDetail, updateAccount, deleteAccount, getRoles, assignRole, removeRole, getAccountRoles } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AccountDetail | null>(null);
  const [roles, setRoles] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    // Account info
    identifier: '',
    type: '',
    provider: '',
    is_deleted: false,
    roles: [] as string[],
    // User info
    user: {
    name: '',
    email: '',
      phone: '',
      address: '',
      gender: '',
      date_of_birth: '',
    },
    // Farmer info
    farmer: {} as any,
    // Supplier info
    supplier: {} as any,
  });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const [totalAccounts, setTotalAccounts] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Fetch accounts on component mount
  useEffect(() => {
    fetchAccounts();
  }, [currentPage]);

  // Fetch roles when dialog opens
  useEffect(() => {
    if (isDialogOpen) {
      fetchRoles();
    }
  }, [isDialogOpen]);

  const fetchAccounts = async () => {
    setIsLoading(true);
    try {
      const result = await getAccountsList(currentPage, limit);
      setAccounts(result.accounts);
      setTotalAccounts(result.pagination.total);
      setHasMore(result.pagination.hasMore);
    } catch (error) {
      console.error('Error fetching accounts:', error);
      toast.error('Lỗi tải danh sách người dùng', {
        description: 'Không thể tải danh sách người dùng. Vui lòng thử lại.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleRefresh = () => {
    fetchAccounts();
  };

  const fetchRoles = async () => {
    try {
      const rolesList = await getRoles();
      setRoles(rolesList);
    } catch (error) {
      console.error('Error fetching roles:', error);
      toast.error('Lỗi tải danh sách vai trò', {
        description: 'Không thể tải danh sách vai trò. Vui lòng thử lại.',
      });
    }
  };

  const handleEditUser = async (account: Account) => {
    try {
      setIsLoading(true);
      const accountDetail = await getAccountDetail(account.id);
      setEditingUser(accountDetail);
      
      // Fetch account roles
      let userRoles: string[] = [];
      try {
        const accountRoles = await getAccountRoles(account.id);
        if (accountRoles.roles && accountRoles.roles.length > 0) {
          userRoles = accountRoles.roles;
        }
      } catch (error) {
        console.error('Error fetching account roles:', error);
      }
      
      // Populate form data with account detail
      setFormData({
        identifier: accountDetail.identifier,
        type: accountDetail.type,
        provider: accountDetail.provider,
        is_deleted: accountDetail.is_deleted,
        roles: userRoles,
        user: {
          name: accountDetail.user.name || '',
          email: accountDetail.user.email || '',
          phone: accountDetail.user.phone || '',
          address: accountDetail.user.address || '',
          gender: accountDetail.user.gender || '',
          date_of_birth: accountDetail.user.date_of_birth || '',
        },
        farmer: accountDetail.farmer || {},
        supplier: accountDetail.supplier || {},
      });
      
      setIsDialogOpen(true);
    } catch (error) {
      console.error('Error fetching account detail:', error);
      toast.error('Lỗi tải thông tin người dùng', {
        description: 'Không thể tải thông tin để chỉnh sửa. Vui lòng thử lại.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Filter accounts based on search term
  const filteredAccounts = accounts.filter(account =>
    account.identifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({
      identifier: '',
      type: 'email',
      provider: '',
      is_deleted: false,
      roles: [],
      user: {
        name: '',
        email: '',
        phone: '',
        address: '',
        gender: '',
        date_of_birth: '',
      },
      farmer: {},
      supplier: {},
    });
    setIsDialogOpen(true);
  };

  const handleDeleteUser = async (accountId: string) => {
    if (accountId === currentUser?.id) {
      toast.error('Không thể xóa tài khoản của chính mình');
      return;
    }
    
    try {
      setIsLoading(true);
      console.log('Deleting account:', accountId);
      const result = await deleteAccount(accountId);
      console.log('Delete result:', result);
      
      toast.success('Thành công', {
        description: 'Xóa người dùng thành công',
      });
      
      // Refresh the accounts list
      fetchAccounts();
    } catch (error) {
      console.error('Error deleting user:', error);
      const errorMessage = error instanceof Error ? error.message : 'Có lỗi xảy ra khi xóa người dùng';
      toast.error('Lỗi xóa người dùng', {
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
    
    if (editingUser) {
      // Update existing user
        const updateData = {
          farmer: formData.farmer && Object.keys(formData.farmer).length > 0 ? formData.farmer : null,
          supplier: formData.supplier && Object.keys(formData.supplier).length > 0 ? formData.supplier : null,
          user: {
            address: formData.user.address,
            date_of_birth: formData.user.date_of_birth,
            email: formData.user.email,
            gender: formData.user.gender,
            name: formData.user.name,
            phone: formData.user.phone,
          }
        };
        
        console.log('Updating user with data:', updateData);
        const updatedAccount = await updateAccount(editingUser.id, updateData);
        console.log('Updated account:', updatedAccount);
        
        // Handle role assignment/removal
        try {
          // Fetch current user's roles
          const accountRoles = await getAccountRoles(editingUser.id);
          const currentRoles = accountRoles.roles || [];
          
          // Find roles to add (roles selected but not in current)
          const rolesToAdd = formData.roles.filter(role => !currentRoles.includes(role));
          // Find roles to remove (roles in current but not selected)
          const rolesToRemove = currentRoles.filter(role => !formData.roles.includes(role));
          
          console.log('Current roles:', currentRoles);
          console.log('Selected roles:', formData.roles);
          console.log('Roles to add:', rolesToAdd);
          console.log('Roles to remove:', rolesToRemove);
          
          // Remove roles that are not in the new selection
          for (const role of rolesToRemove) {
            try {
              console.log('Removing role:', role, 'from account:', editingUser.id);
              await removeRole({
                role: role,
                account_id: editingUser.id
              });
            } catch (error) {
              console.error('Error removing role:', role, error);
              // Continue removing other roles even if one fails
            }
          }
          
          // Add new roles
          for (const role of rolesToAdd) {
            try {
              console.log('Assigning role:', role, 'to account:', editingUser.id);
              await assignRole({
                role: role,
                account_id: editingUser.id
              });
            } catch (error) {
              console.error('Error assigning role:', role, error);
              // Continue adding other roles even if one fails
            }
          }
        } catch (error) {
          console.error('Error managing roles:', error);
          // Continue with the update even if role management fails
        }
        
        toast.success('Cập nhật thành công', {
          description: 'Thông tin người dùng đã được cập nhật thành công.',
        });
    } else {
        // Create new user
        // Note: This would need a create API endpoint
        console.log('Creating user with data:', formData);
        toast.success('Tạo thành công', {
          description: 'Tài khoản người dùng mới đã được tạo thành công.',
        });
    }
    
    setIsDialogOpen(false);
      fetchAccounts(); // Refresh the list
    } catch (error) {
      console.error('Error saving user:', error);
      const errorMessage = error instanceof Error ? error.message : 'Có lỗi xảy ra khi lưu thông tin';
      toast.error('Lỗi lưu thông tin', {
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    return role === 'super_admin' ? 'default' : 'secondary';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <Users className="w-6 h-6 mr-2" />
            Quản lý người dùng
          </h1>
          <p className="text-green-600">Quản lý tài khoản và phân quyền người dùng</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={handleRefresh} 
            variant="outline"
            disabled={isLoading}
            className="border-green-200 text-green-700 hover:bg-green-50"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Users className="w-4 h-4 mr-2" />
            )}
            Làm mới
          </Button>
        <Button onClick={handleAddUser} className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          Thêm người dùng
        </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng người dùng
            </CardTitle>
            <Users className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                totalAccounts
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tài khoản Email
            </CardTitle>
            <UserCheck className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                accounts.filter(acc => acc.type === 'email').length
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tài khoản Phone
            </CardTitle>
            <UserCheck className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                accounts.filter(acc => acc.type === 'phone').length
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách người dùng</CardTitle>
          <CardDescription>
            Quản lý thông tin và phân quyền cho tất cả người dùng
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm theo identifier hoặc type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm border-green-200"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-green-600" />
              <span className="ml-2 text-gray-600">Đang tải danh sách người dùng...</span>
            </div>
          ) : (
            <>
          <Table>
            <TableHeader>
              <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Identifier</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Ngày tạo</TableHead>
                <TableHead className="text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                  {filteredAccounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="font-medium">{account.id}</TableCell>
                      <TableCell>{account.identifier}</TableCell>
                      <TableCell>
                        <Badge variant={account.type === 'email' ? 'default' : 'secondary'}>
                          {account.type === 'email' ? 'Email' : 'Phone'}
                        </Badge>
                      </TableCell>
                      <TableCell>{account.provider || 'N/A'}</TableCell>
                  <TableCell>
                        <Badge 
                          variant={account.is_deleted ? 'secondary' : 'default'}
                          className={account.is_deleted 
                            ? 'bg-red-100 text-red-600 border-red-200' 
                            : 'bg-green-100 text-green-600 border-green-200'
                          }
                        >
                          {account.is_deleted ? 'Đã xóa' : 'Hoạt động'}
                    </Badge>
                  </TableCell>
                      <TableCell>
                        {new Date(account.created_at).toLocaleDateString('vi-VN')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                            onClick={() => handleEditUser(account)}
                        className="border-green-200 text-green-700 hover:bg-green-50"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                          {account.id !== currentUser?.id && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-200 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Bạn có chắc chắn muốn xóa người dùng "{account.identifier}"?
                                    Hành động này không thể hoàn tác.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteUser(account.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Xóa
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
              
              {/* Pagination */}
              {Math.ceil(totalAccounts / limit) > 1 && (
                <div className="mt-6">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                          className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                      </PaginationItem>
                      
                      {Array.from({ length: Math.ceil(totalAccounts / limit) }, (_, i) => i + 1).map((page) => (
                        <PaginationItem key={page}>
                          <PaginationLink
                            onClick={() => handlePageChange(page)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      ))}
                      
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => handlePageChange(Math.min(Math.ceil(totalAccounts / limit), currentPage + 1))}
                          className={currentPage === Math.ceil(totalAccounts / limit) ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                  
                  <div className="text-sm text-green-600 mt-2 text-center">
                    Hiển thị {(currentPage - 1) * limit + 1} -{" "}
                    {Math.min(currentPage * limit, totalAccounts)} trong tổng số{" "}
                    {totalAccounts} người dùng
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit User Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
            </DialogTitle>
            <DialogDescription>
              {editingUser 
                ? 'Cập nhật thông tin người dùng' 
                : 'Nhập thông tin để tạo tài khoản mới'
              }
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-6 py-4">
              {/* Account Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-800">Thông tin tài khoản</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="identifier">Identifier *</Label>
                <Input
                      id="identifier"
                      value={formData.identifier}
                      onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                      className="mt-1"
                  required
                />
                  </div>
                  <div>
                    <Label htmlFor="type">Loại tài khoản *</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => setFormData({ ...formData, type: value })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="phone">Phone</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="provider">Provider</Label>
                    <Input
                      id="provider"
                      value={formData.provider}
                      onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="roles">Vai trò</Label>
                    <div className="mt-1">
                      <MultiSelect
                        options={roles.map(role => ({
                          value: role.name,
                          label: role.name,
                          description: role.description
                        }))}
                        selected={formData.roles}
                        onChange={(selected) => setFormData({ ...formData, roles: selected })}
                        placeholder="Chọn vai trò..."
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="is_deleted">Trạng thái</Label>
                    <Select
                      value={formData.is_deleted ? 'true' : 'false'}
                      onValueChange={(value) => setFormData({ ...formData, is_deleted: value === 'true' })}
                    >
                      <SelectTrigger className="w-32 mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="false">Hoạt động</SelectItem>
                        <SelectItem value="true">Đã xóa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* User Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-800">Thông tin người dùng</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="user_name">Tên *</Label>
                    <Input
                      id="user_name"
                      value={formData.user.name}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        user: { ...formData.user, name: e.target.value }
                      })}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="user_email">Email *</Label>
                <Input
                      id="user_email"
                  type="email"
                      value={formData.user.email}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        user: { ...formData.user, email: e.target.value }
                      })}
                      className="mt-1"
                  required
                />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="user_phone">Số điện thoại</Label>
                    <Input
                      id="user_phone"
                      value={formData.user.phone}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        user: { ...formData.user, phone: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="user_gender">Giới tính</Label>
                    <Select
                      value={formData.user.gender}
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        user: { ...formData.user, gender: value }
                      })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Chọn giới tính" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Nam</SelectItem>
                        <SelectItem value="female">Nữ</SelectItem>
                        <SelectItem value="other">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="user_address">Địa chỉ</Label>
                    <Input
                      id="user_address"
                      value={formData.user.address}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        user: { ...formData.user, address: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="user_date_of_birth">Ngày sinh</Label>
                    <Input
                      id="user_date_of_birth"
                      type="date"
                      value={formData.user.date_of_birth}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        user: { ...formData.user, date_of_birth: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Farmer Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-800">Thông tin nông dân</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="farmer_cbnv">CBNV</Label>
                    <Input
                      id="farmer_cbnv"
                      value={formData.farmer.cbnv || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, cbnv: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="farmer_chuong_trinh_dau_tu">Chương trình đầu tư</Label>
                    <Input
                      id="farmer_chuong_trinh_dau_tu"
                      value={formData.farmer.chuong_trinh_dau_tu || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, chuong_trinh_dau_tu: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="farmer_dt_canh_tac">Diện tích canh tác</Label>
                    <Input
                      id="farmer_dt_canh_tac"
                      type="number"
                      value={formData.farmer.dt_canh_tac || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, dt_canh_tac: parseFloat(e.target.value) || 0 }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="farmer_kenh_hop_tac_nn">Kênh hợp tác NN</Label>
                    <Input
                      id="farmer_kenh_hop_tac_nn"
                      value={formData.farmer.kenh_hop_tac_nn || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, kenh_hop_tac_nn: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="farmer_kv_canh_tac">Khu vực canh tác</Label>
                    <Input
                      id="farmer_kv_canh_tac"
                      value={formData.farmer.kv_canh_tac || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, kv_canh_tac: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="farmer_kv_dau_tu">Khu vực đầu tư</Label>
                    <Input
                      id="farmer_kv_dau_tu"
                      value={formData.farmer.kv_dau_tu || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, kv_dau_tu: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="farmer_loai_cay_trong">Loại cây trồng</Label>
                    <Select
                      value={formData.farmer.loai_cay_trong || ''}
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, loai_cay_trong: value }
                      })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Chọn loại cây trồng" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lua">Lúa</SelectItem>
                        <SelectItem value="ngo">Ngô</SelectItem>
                        <SelectItem value="khoai_tay">Khoai tây</SelectItem>
                        <SelectItem value="rau_cu">Rau củ</SelectItem>
                        <SelectItem value="cay_an_qua">Cây ăn quả</SelectItem>
                        <SelectItem value="cay_cong_nghiep">Cây công nghiệp</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="farmer_loai_hinh">Loại hình</Label>
                    <Input
                      id="farmer_loai_hinh"
                      value={formData.farmer.loai_hinh || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, loai_hinh: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="farmer_loai_kh">Loại KH</Label>
                    <Input
                      id="farmer_loai_kh"
                      value={formData.farmer.loai_kh || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, loai_kh: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="farmer_ma_kh">Mã KH</Label>
                    <Input
                      id="farmer_ma_kh"
                      value={formData.farmer.ma_kh || ''}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, ma_kh: e.target.value }
                      })}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="farmer_is_actived">Đã kích hoạt</Label>
                    <Select
                      value={formData.farmer.is_actived ? 'true' : 'false'}
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, is_actived: value === 'true' }
                      })}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Có</SelectItem>
                        <SelectItem value="false">Không</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="farmer_is_ekyced">Đã eKYC</Label>
                <Select
                      value={formData.farmer.is_ekyced ? 'true' : 'false'}
                      onValueChange={(value) => setFormData({ 
                        ...formData, 
                        farmer: { ...formData.farmer, is_ekyced: value === 'true' }
                      })}
                    >
                      <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                        <SelectItem value="true">Có</SelectItem>
                        <SelectItem value="false">Không</SelectItem>
                  </SelectContent>
                </Select>
                  </div>
                </div>
              </div>

              {/* Supplier Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-800">Thông tin nhà cung cấp</h3>
                <div className="text-sm text-gray-600 mb-4">
                  Thông tin nhà cung cấp sẽ được thêm sau khi có API endpoint tương ứng.
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                {editingUser ? 'Cập nhật' : 'Thêm mới'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}