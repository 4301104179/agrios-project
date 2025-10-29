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
  Building2,
  Loader2,
  RefreshCw,
  Search,
  Edit,
  Plus,
} from 'lucide-react';
import { areaService } from '@/services/api';
import type { Hub, BusinessUnit, CreateHubRequest, UpdateHubRequest } from '@/services/api/area';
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

export default function ServiceStations() {
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [businessUnits, setBusinessUnits] = useState<BusinessUnit[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingHub, setEditingHub] = useState<Hub | null>(null);
  const [formData, setFormData] = useState<CreateHubRequest>({
    code: '',
    name: '',
    bu_id: 0,
    address: '',
    latitude: 0,
    longitude: 0,
    type: '1',
    manager_name: '',
    phone_number: '',
    status: 'active',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchBusinessUnits();
    fetchHubs();
  }, []);

  const fetchBusinessUnits = async () => {
    try {
      const data = await areaService.getBusinessUnits();
      setBusinessUnits(data);
    } catch (err) {
      console.error('Error fetching business units:', err);
      // Don't show error toast as this is background fetch
    }
  };

  const fetchHubs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch all hubs without type filter
      const data = await areaService.getHubs();
      setHubs(data);
    } catch (err) {
      console.error('Error fetching hubs:', err);
      const errorMessage = err instanceof Error ? err.message : 'Không thể tải danh sách trạm dịch vụ';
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
    fetchHubs();
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      active: { label: 'Đang hoạt động', variant: 'default' },
      unactive: { label: 'Dừng hoạt động', variant: 'secondary' },
    };

    const config = statusConfig[status] || { label: status, variant: 'outline' as const };
    return (
      <Badge variant={config.variant} className={status === 'active' ? 'bg-green-100 text-green-800 border-green-200' : ''}>
        {config.label}
      </Badge>
    );
  };

  const getHubTypeLabel = (type: string) => {
    // Mapping type to display name
    const typeMapping: Record<string, string> = {
      '1': 'AgriC Hub',
    };
    return typeMapping[type] || type || 'Chưa có';
  };

  const getBUCode = (buId: string): string => {
    if (!buId) return 'Chưa có';
    const bu = businessUnits.find(b => b.id === buId);
    return bu?.code || buId;
  };

  const handleEdit = (hub: Hub) => {
    setEditingHub(hub);
    setFormData({
      code: hub.code,
      name: hub.name,
      bu_id: parseInt(hub.bu_id) || 0,
      address: hub.address || '',
      latitude: hub.latitude || 0,
      longitude: hub.longitude || 0,
      type: hub.type || '1',
      manager_name: hub.manager_name || '',
      phone_number: hub.phone_number || '',
      status: hub.status || 'active',
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHub) return;

    setIsSubmitting(true);
    try {
      const updated = await areaService.updateHub(editingHub.id, formData);
      setHubs(hubs.map(h => h.id === editingHub.id ? updated : h));
      setIsEditDialogOpen(false);
      setEditingHub(null);
      toast.success('Cập nhật thành công', {
        description: 'Thông tin trạm dịch vụ đã được cập nhật thành công.',
      });
    } catch (err) {
      console.error('Error updating hub:', err);
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra khi cập nhật trạm dịch vụ';
      toast.error('Lỗi cập nhật', {
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditDialogOpen(false);
    setEditingHub(null);
    setFormData({
      code: '',
      name: '',
      bu_id: 0,
      address: '',
      latitude: 0,
      longitude: 0,
      type: '1',
      manager_name: '',
      phone_number: '',
      status: 'active',
    });
  };

  const handleAdd = () => {
    setEditingHub(null);
    setFormData({
      code: '',
      name: '',
      bu_id: 0,
      address: '',
      latitude: 0,
      longitude: 0,
      type: '1',
      manager_name: '',
      phone_number: '',
      status: 'active',
    });
    setIsCreateDialogOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSubmitting(true);
    try {
      const newHub = await areaService.createHub(formData);
      
      // Add the new hub to the list
      setHubs([newHub, ...hubs]);
      
      setIsCreateDialogOpen(false);
      setFormData({
        code: '',
        name: '',
        bu_id: 0,
        address: '',
        latitude: 0,
        longitude: 0,
        type: '1',
        manager_name: '',
        phone_number: '',
        status: 'active',
      });
      
      toast.success('Thêm thành công', {
        description: 'Trạm dịch vụ mới đã được tạo thành công.',
      });
    } catch (err) {
      console.error('Error creating hub:', err);
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra khi tạo trạm dịch vụ';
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
      bu_id: 0,
      address: '',
      latitude: 0,
      longitude: 0,
      type: '1',
      manager_name: '',
      phone_number: '',
      status: 'active',
    });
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

  // Filter hubs based on search term
  const filteredHubs = (hubs || []).filter(hub =>
    hub?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub?.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub?.bu_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub?.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub?.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <Building2 className="w-6 h-6 mr-2" />
            Danh sách Trạm dịch vụ
          </h1>
          <p className="text-green-600">Quản lý danh sách các trạm dịch vụ nông nghiệp</p>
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
            Thêm trạm dịch vụ
          </Button>
        </div>
      </div>

      {/* Stats Card */}
      <Card className="border-green-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-green-800">
            Tổng số trạm dịch vụ
          </CardTitle>
          <Building2 className="w-4 h-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-900">
            {isLoading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              (hubs || []).length
            )}
          </div>
        </CardContent>
      </Card>

      {/* Hubs Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách trạm dịch vụ</CardTitle>
          <CardDescription>
            Danh sách tất cả các trạm dịch vụ trong hệ thống
          </CardDescription>
          <div className="flex items-center space-x-2 mt-4">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm theo tên, mã, BU, loại trạm hoặc trạng thái..."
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
                onClick={fetchHubs}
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
          ) : filteredHubs.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 mx-auto text-green-300 mb-4" />
              <p className="text-green-600">
                {searchTerm ? 'Không tìm thấy trạm nào phù hợp' : 'Chưa có trạm dịch vụ nào'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-20">ID</TableHead>
                    <TableHead>Mã trạm</TableHead>
                    <TableHead>Tên trạm</TableHead>
                    <TableHead>BU</TableHead>
                    <TableHead>Loại trạm</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Thời gian tạo</TableHead>
                    <TableHead className="w-32 text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHubs.map((hub) => (
                    <TableRow key={hub.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium text-gray-900">
                        {hub.id}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600 font-mono">
                          {hub.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="font-medium text-gray-900 truncate" title={hub.name}>
                            {hub.name}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600 font-mono">
                          {getBUCode(hub.bu_id)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-sm">
                          {getHubTypeLabel(hub.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(hub.status)}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600">
                          {formatDate(hub.created_at)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(hub)}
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
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Thêm trạm dịch vụ</DialogTitle>
            <DialogDescription>
              Tạo mới trạm dịch vụ trong hệ thống.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="create_code">Mã trạm *</Label>
                <Input
                  id="create_code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  className="mt-1"
                  placeholder="Nhập mã trạm"
                />
              </div>
              <div>
                <Label htmlFor="create_name">Tên trạm *</Label>
                <Input
                  id="create_name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="mt-1"
                  placeholder="Nhập tên trạm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="create_bu_id">BU *</Label>
                <Select
                  value={formData.bu_id.toString()}
                  onValueChange={(value) => setFormData({ ...formData, bu_id: parseInt(value) || 0 })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Chọn BU" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessUnits.map((bu) => (
                      <SelectItem key={bu.id} value={bu.id}>
                        {bu.code} - {bu.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="create_type">Loại trạm *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Chọn loại trạm" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">AgriC Hub</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="create_address">Địa chỉ</Label>
              <Input
                id="create_address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="mt-1"
                placeholder="Nhập địa chỉ"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="create_latitude">Vĩ độ (Latitude)</Label>
                <Input
                  id="create_latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })}
                  className="mt-1"
                  placeholder="Ví dụ: 13.7563"
                />
              </div>
              <div>
                <Label htmlFor="create_longitude">Kinh độ (Longitude)</Label>
                <Input
                  id="create_longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })}
                  className="mt-1"
                  placeholder="Ví dụ: 100.5018"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="create_manager_name">Người quản lý</Label>
                <Input
                  id="create_manager_name"
                  value={formData.manager_name}
                  onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
                  className="mt-1"
                  placeholder="Nhập tên người quản lý"
                />
              </div>
              <div>
                <Label htmlFor="create_phone_number">Số điện thoại</Label>
                <Input
                  id="create_phone_number"
                  value={formData.phone_number}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  className="mt-1"
                  placeholder="Nhập số điện thoại"
                />
              </div>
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
                  <SelectItem value="active">Đang hoạt động</SelectItem>
                  <SelectItem value="unactive">Dừng hoạt động</SelectItem>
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
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa trạm dịch vụ</DialogTitle>
            <DialogDescription>
              Cập nhật thông tin trạm dịch vụ.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit_code">Mã trạm *</Label>
                <Input
                  id="edit_code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  className="mt-1"
                  placeholder="Nhập mã trạm"
                />
              </div>
              <div>
                <Label htmlFor="edit_name">Tên trạm *</Label>
                <Input
                  id="edit_name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="mt-1"
                  placeholder="Nhập tên trạm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit_bu_id">BU *</Label>
                <Select
                  value={formData.bu_id.toString()}
                  onValueChange={(value) => setFormData({ ...formData, bu_id: parseInt(value) || 0 })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Chọn BU" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessUnits.map((bu) => (
                      <SelectItem key={bu.id} value={bu.id}>
                        {bu.code} - {bu.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit_type">Loại trạm *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Chọn loại trạm" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">AgriC Hub</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="edit_address">Địa chỉ</Label>
              <Input
                id="edit_address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="mt-1"
                placeholder="Nhập địa chỉ"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit_latitude">Vĩ độ (Latitude)</Label>
                <Input
                  id="edit_latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })}
                  className="mt-1"
                  placeholder="Ví dụ: 13.7563"
                />
              </div>
              <div>
                <Label htmlFor="edit_longitude">Kinh độ (Longitude)</Label>
                <Input
                  id="edit_longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })}
                  className="mt-1"
                  placeholder="Ví dụ: 100.5018"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit_manager_name">Người quản lý</Label>
                <Input
                  id="edit_manager_name"
                  value={formData.manager_name}
                  onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
                  className="mt-1"
                  placeholder="Nhập tên người quản lý"
                />
              </div>
              <div>
                <Label htmlFor="edit_phone_number">Số điện thoại</Label>
                <Input
                  id="edit_phone_number"
                  value={formData.phone_number}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  className="mt-1"
                  placeholder="Nhập số điện thoại"
                />
              </div>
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
                  <SelectItem value="active">Đang hoạt động</SelectItem>
                  <SelectItem value="unactive">Dừng hoạt động</SelectItem>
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
