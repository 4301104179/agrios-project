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
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingBusinessUnit, setEditingBusinessUnit] = useState<BusinessUnit | null>(null);
  const [formData, setFormData] = useState<CreateBusinessUnitRequest>({
    code: '',
    name: '',
    status: 'active',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchBusinessUnits();
  }, []);

  const fetchBusinessUnits = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await areaService.getBusinessUnits();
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
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra khi cập nhật khu vực hoạt động';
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
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra khi tạo khu vực hoạt động';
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

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      active: { label: 'Hoạt động', variant: 'default' },
      inactive: { label: 'Không hoạt động', variant: 'secondary' },
    };

    const config = statusConfig[status] || { label: status, variant: 'outline' as const };
    return (
      <Badge variant={config.variant} className={status === 'active' ? 'bg-green-100 text-green-800 border-green-200' : ''}>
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

  // Filter business units based on search term
  const filteredBusinessUnits = (businessUnits || []).filter(bu =>
    bu?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bu?.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bu?.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              placeholder="Tìm kiếm theo tên, mã hoặc trạng thái..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm border-green-200 focus:border-green-500"
            />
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
                    <TableHead>Cập nhật lần cuối</TableHead>
                    <TableHead className="w-32 text-right">Thao tác</TableHead>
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
                      <TableCell>
                        <span className="text-sm text-gray-600">
                          {formatDate(bu.updated_at)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(bu)}
                          className="border-green-200 text-green-700 hover:bg-green-50"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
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
    </div>
  );
}
