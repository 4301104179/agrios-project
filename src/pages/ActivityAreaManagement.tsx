import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  MapPin,
  Loader2,
  RefreshCw,
  Search,
  Edit,
  Plus,
  Eye,
  Calendar,
} from 'lucide-react';
import { areaService } from '@/services/api';
import type { BusinessUnit, CreateBusinessUnitRequest, UpdateBusinessUnitRequest } from '@/services/api/area';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function ActivityAreaManagement() {
  const [businessUnits, setBusinessUnits] = useState<BusinessUnit[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [editingBusinessUnit, setEditingBusinessUnit] = useState<BusinessUnit | null>(null);
  const [selectedBusinessUnit, setSelectedBusinessUnit] = useState<BusinessUnit | null>(null);
  const [formData, setFormData] = useState<CreateBusinessUnitRequest>({
    code: '',
    name: '',
    status: 'active',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchBusinessUnits();
  }, [statusFilter]);

  const fetchBusinessUnits = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Map filter value to API status: 'active' -> 'active', 'unactive' -> 'inactive', 'all' -> undefined
      const apiStatus = statusFilter === 'all' ? undefined : (statusFilter === 'unactive' ? 'inactive' : statusFilter as 'active' | 'inactive');
      const data = await areaService.getBusinessUnits(apiStatus);
      setBusinessUnits(data);
    } catch (err) {
      console.error('Error fetching business units:', err);
      const errorMessage = err instanceof Error ? err.message : 'Không thể tải danh sách khu vực hoạt động';
      setError(errorMessage);
      toast.error('Lỗi tải dữ liệu', {
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchBusinessUnits();
  };

  const handleViewDetail = (bu: BusinessUnit) => {
    setSelectedBusinessUnit(bu);
    setIsDetailDialogOpen(true);
  };

  const handleEdit = (bu: BusinessUnit) => {
    setEditingBusinessUnit(bu);
    setFormData({
      code: bu.code,
      name: bu.name,
      status: bu.status,
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingBusinessUnit) return;

    setIsSubmitting(true);
    try {
      const updated = await areaService.updateBusinessUnit(editingBusinessUnit.id, formData);
      
      // Update the business unit in the list
      setBusinessUnits(businessUnits.map(bu => 
        bu.id === editingBusinessUnit.id ? updated : bu
      ));
      
      setIsEditDialogOpen(false);
      setEditingBusinessUnit(null);
      
      toast.success('Cập nhật thành công', {
        description: 'Thông tin khu vực hoạt động đã được cập nhật thành công.',
      });
    } catch (err) {
      console.error('Error updating business unit:', err);
      const errorMessage = parseApiError(err);
      toast.error('Lỗi cập nhật', {
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditDialogOpen(false);
    setEditingBusinessUnit(null);
    setFormData({
      code: '',
      name: '',
      status: 'active',
    });
  };

  const handleAdd = () => {
    setEditingBusinessUnit(null);
    setFormData({
      code: '',
      name: '',
      status: 'active',
    });
    setIsCreateDialogOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSubmitting(true);
    try {
      const newBU = await areaService.createBusinessUnit(formData);
      
      // Add the new business unit to the list
      setBusinessUnits([newBU, ...businessUnits]);
      
      setIsCreateDialogOpen(false);
      setFormData({
        code: '',
        name: '',
        status: 'active',
      });
      
      toast.success('Thêm thành công', {
        description: 'Khu vực hoạt động mới đã được tạo thành công.',
      });
    } catch (err) {
      console.error('Error creating business unit:', err);
      const errorMessage = parseApiError(err);
      toast.error('Lỗi tạo mới', {
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelCreate = () => {
    setIsCreateDialogOpen(false);
    setFormData({
      code: '',
      name: '',
      status: 'active',
    });
  };

  /**
   * Extract business unit code from duplicate error message
   * @param message - Error message from API
   * @returns Business unit code if found, null otherwise
   */
  const extractBusinessUnitCodeFromMessage = (message: string): string | null => {
    // Pattern: "business unit with code 'XXX' already exists" or "bu with code 'XXX' already exists"
    const duplicateCodePattern = /(?:business unit|bu) with code ['"]([^'"]+)['"] already exists/i;
    const match = message.match(duplicateCodePattern);
    return match && match[1] ? match[1] : null;
  };

  /**
   * Parse API error and return user-friendly message
   * @param error - The error object from API (ApiError or Error)
   * @returns Formatted error message for display
   */
  const parseApiError = (error: unknown): string => {
    // Extract error information
    let errorCode: string | undefined;
    let errorMessage = '';

    if (error && typeof error === 'object') {
      // Handle ApiError structure: { message, status, code }
      if ('code' in error) {
        errorCode = String(error.code);
      }
      if ('message' in error) {
        errorMessage = String(error.message);
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    }

    // Handle error by code
    if (errorCode) {
      switch (errorCode) {
        case '006': {
          // Duplicate business unit code error
          const buCode = extractBusinessUnitCodeFromMessage(errorMessage);
          if (buCode) {
            return `Mã vùng '${buCode}' đã tồn tại.`;
          }
          return errorMessage || 'Mã vùng đã tồn tại.';
        }

        case '001':
        case '002':
        case '003':
        case '004':
        case '005': {
          // Other error codes - return message from API
          return errorMessage || 'Có lỗi xảy ra. Vui lòng thử lại.';
        }

        default: {
          // Unknown error code - try to extract meaningful message
          if (errorMessage) {
            // Check if message contains duplicate pattern even without code match
            const buCode = extractBusinessUnitCodeFromMessage(errorMessage);
            if (buCode) {
              return `Mã vùng '${buCode}' đã tồn tại.`;
            }
            return errorMessage;
          }
          return 'Có lỗi xảy ra. Vui lòng thử lại.';
        }
      }
    }

    // No error code, check message for patterns
    if (errorMessage) {
      const buCode = extractBusinessUnitCodeFromMessage(errorMessage);
      if (buCode) {
        return `Mã vùng '${buCode}' đã tồn tại.`;
      }
      return errorMessage;
    }

    // Fallback
    return 'Có lỗi xảy ra. Vui lòng thử lại.';
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; color: string }> = {
      active: { label: 'Hoạt động', color: 'bg-green-100 text-green-800' },
      inactive: { label: 'Không hoạt động', color: 'bg-red-100 text-red-800' },
    };

    const config = statusConfig[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  // Filter business units based on search term only (status is already filtered by API)
  const filteredBusinessUnits = (businessUnits || []).filter(bu => {
    const matchesSearch = 
      bu?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bu?.code?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <MapPin className="w-6 h-6 mr-2" />
            Quản lý khu vực hoạt động
          </h1>
          <p className="text-green-600">Quản lý các khu vực hoạt động nông nghiệp</p>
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
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Làm mới
          </Button>
          <Button onClick={handleAdd} className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" />
            Thêm khu vực
          </Button>
        </div>
      </div>

      {/* Stats Card */}
      <Card className="border-green-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-green-800">
            Tổng số khu vực hoạt động
          </CardTitle>
          <MapPin className="w-4 h-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-900">
            {isLoading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              (businessUnits || []).length
            )}
          </div>
        </CardContent>
      </Card>

      {/* Business Units Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách khu vực hoạt động</CardTitle>
          <CardDescription>
            Danh sách tất cả các khu vực hoạt động trong hệ thống
          </CardDescription>
                <div className="flex items-center space-x-2 mt-4">
                  <Search className="w-4 h-4 text-green-600" />
                  <Input
                    placeholder="Tìm kiếm theo mã vùng, tên vùng"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm border-green-200 focus:border-green-500"
                  />
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40 border-green-200">
                      <SelectValue placeholder="Trạng thái" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả trạng thái</SelectItem>
                      <SelectItem value="active">Đang hoạt động</SelectItem>
                      <SelectItem value="unactive">Dừng hoạt động</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">{error}</p>
              <Button
                onClick={fetchBusinessUnits}
                variant="outline"
                size="sm"
                className="mt-2"
              >
                Thử lại
              </Button>
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-green-600" />
              <span className="ml-2 text-green-600">Đang tải dữ liệu...</span>
            </div>
          ) : filteredBusinessUnits.length === 0 ? (
            <div className="text-center py-12">
              <MapPin className="w-16 h-16 mx-auto text-green-300 mb-4" />
              <p className="text-green-600">
                {searchTerm ? 'Không tìm thấy khu vực nào phù hợp' : 'Chưa có khu vực hoạt động nào'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-20">ID</TableHead>
                    <TableHead>Mã</TableHead>
                    <TableHead>Tên khu vực</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Ngày tạo</TableHead>
                    <TableHead className="w-40 text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBusinessUnits.map((bu) => (
                    <TableRow key={bu.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium text-gray-900">
                        {bu.id}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600 font-mono">
                          {bu.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="font-medium text-gray-900 truncate" title={bu.name}>
                            {bu.name}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(bu.status)}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600">
                          {formatDate(bu.created_at)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetail(bu)}
                            className="border-blue-200 text-blue-700 hover:bg-blue-50"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(bu)}
                            className="border-green-200 text-green-700 hover:bg-green-50"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Thêm khu vực hoạt động</DialogTitle>
            <DialogDescription>
              Tạo mới khu vực hoạt động trong hệ thống.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div>
              <Label htmlFor="create_code">Mã *</Label>
              <Input
                id="create_code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                required
                className="mt-1"
                placeholder="Nhập mã khu vực"
              />
            </div>
            <div>
              <Label htmlFor="create_name">Tên khu vực *</Label>
              <Input
                id="create_name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="mt-1"
                placeholder="Nhập tên khu vực"
              />
            </div>
            <div>
              <Label htmlFor="create_status">Trạng thái *</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Hoạt động</SelectItem>
                  <SelectItem value="inactive">Không hoạt động</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelCreate}
                disabled={isSubmitting}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                className="bg-green-600 hover:bg-green-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang tạo...
                  </>
                ) : (
                  'Tạo mới'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa khu vực hoạt động</DialogTitle>
            <DialogDescription>
              Cập nhật thông tin khu vực hoạt động.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div>
              <Label htmlFor="edit_code">Mã *</Label>
              <Input
                id="edit_code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                required
                className="mt-1"
                placeholder="Nhập mã khu vực"
              />
            </div>
            <div>
              <Label htmlFor="edit_name">Tên khu vực *</Label>
              <Input
                id="edit_name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="mt-1"
                placeholder="Nhập tên khu vực"
              />
            </div>
            <div>
              <Label htmlFor="edit_status">Trạng thái *</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Hoạt động</SelectItem>
                  <SelectItem value="inactive">Không hoạt động</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelEdit}
                disabled={isSubmitting}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                className="bg-green-600 hover:bg-green-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang cập nhật...
                  </>
                ) : (
                  'Cập nhật'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-bold text-green-800">
                  Chi tiết khu vực hoạt động
                </DialogTitle>
                <DialogDescription>
                  Thông tin chi tiết về khu vực hoạt động
                </DialogDescription>
              </div>
              {selectedBusinessUnit && (
                <div>
                  {getStatusBadge(selectedBusinessUnit.status)}
                </div>
              )}
            </div>
          </DialogHeader>

          {selectedBusinessUnit && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Thông tin cơ bản
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-gray-500">ID</Label>
                    <p className="font-medium text-gray-900">{selectedBusinessUnit.id}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Mã khu vực</Label>
                    <p className="font-medium text-gray-900 font-mono">{selectedBusinessUnit.code}</p>
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-sm text-gray-500">Tên khu vực</Label>
                    <p className="font-medium text-gray-900">{selectedBusinessUnit.name}</p>
                  </div>
                </div>
              </div>

              {/* Timestamps */}
              <div>
                <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Thông tin thời gian
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-gray-500">Ngày tạo</Label>
                    <p className="font-medium text-gray-900">{formatDate(selectedBusinessUnit.created_at)}</p>
                  </div>
                  {selectedBusinessUnit.updated_at && (
                    <div>
                      <Label className="text-sm text-gray-500">Ngày cập nhật</Label>
                      <p className="font-medium text-gray-900">{formatDate(selectedBusinessUnit.updated_at)}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDetailDialogOpen(false)}
            >
              Đóng
            </Button>
            {selectedBusinessUnit && (
              <Button
                onClick={() => {
                  setIsDetailDialogOpen(false);
                  handleEdit(selectedBusinessUnit);
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                <Edit className="w-4 h-4 mr-2" />
                Chỉnh sửa
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
