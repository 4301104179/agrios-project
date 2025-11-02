import React, { useState, useEffect, useRef } from 'react';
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
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Building2,
  Loader2,
  RefreshCw,
  Search,
  Edit,
  Plus,
  Eye,
  MapPin,
  Phone,
  User,
  Calendar,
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

const ITEMS_PER_PAGE = 10;

export default function ServiceStations() {
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [businessUnits, setBusinessUnits] = useState<BusinessUnit[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [editingHub, setEditingHub] = useState<Hub | null>(null);
  const [selectedHub, setSelectedHub] = useState<Hub | null>(null);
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
  const [buError, setBuError] = useState<string | null>(null);
  const buSelectRef = useRef<HTMLButtonElement>(null);
  const editBuSelectRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetchBusinessUnits();
    fetchHubs();
  }, [statusFilter]);

  const fetchBusinessUnits = async () => {
    try {
      // Only fetch active business units for the form select
      const data = await areaService.getBusinessUnits('active');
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
      // Map filter value to API status: 'active' -> 'active', 'unactive' -> 'inactive', 'all' -> undefined
      const apiStatus = statusFilter === 'all' ? undefined : (statusFilter === 'unactive' ? 'unactive' : statusFilter as 'active' | 'unactive');
      const data = await areaService.getHubs(undefined, apiStatus);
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
    const statusConfig: Record<string, { label: string; color: string }> = {
      active: { label: 'Đang hoạt động', color: 'bg-green-100 text-green-800' },
      unactive: { label: 'Dừng hoạt động', color: 'bg-red-100 text-red-800' },
    };

    const config = statusConfig[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
    return (
      <Badge className={config.color}>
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

  /**
   * Extract hub code from duplicate error message
   * @param message - Error message from API
   * @returns Hub code if found, null otherwise
   */
  const extractHubCodeFromMessage = (message: string): string | null => {
    // Pattern: "hub with code 'XXX' already exists"
    const duplicateCodePattern = /hub with code ['"]([^'"]+)['"] already exists/i;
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
          // Duplicate hub code error
          const hubCode = extractHubCodeFromMessage(errorMessage);
          if (hubCode) {
            return `Mã trạm '${hubCode}' đã tồn tại.`;
          }
          return errorMessage || 'Mã trạm đã tồn tại.';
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
            const hubCode = extractHubCodeFromMessage(errorMessage);
            if (hubCode) {
              return `Mã trạm '${hubCode}' đã tồn tại.`;
            }
            return errorMessage;
          }
          return 'Có lỗi xảy ra. Vui lòng thử lại.';
        }
      }
    }

    // No error code, check message for patterns
    if (errorMessage) {
      const hubCode = extractHubCodeFromMessage(errorMessage);
      if (hubCode) {
        return `Mã trạm '${hubCode}' đã tồn tại.`;
      }
      return errorMessage;
    }

    // Fallback
    return 'Có lỗi xảy ra. Vui lòng thử lại.';
  };

  const handleViewDetail = (hub: Hub) => {
    setSelectedHub(hub);
    setIsDetailDialogOpen(true);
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
    setBuError(null);
    setIsEditDialogOpen(true);
  };


  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHub) return;

    // Validate fields in order: code -> name -> bu_id -> address -> manager_name -> phone_number
    
    // Check Mã trạm (code)
    if (!formData.code || formData.code.trim() === '') {
      const codeInput = document.getElementById('edit_code') as HTMLInputElement;
      codeInput?.focus();
      return;
    }

    // Check Tên trạm (name)
    if (!formData.name || formData.name.trim() === '') {
      const nameInput = document.getElementById('edit_name') as HTMLInputElement;
      nameInput?.focus();
      return;
    }

    // Check Vùng hoạt động (bu_id)
    if (!formData.bu_id || formData.bu_id === 0) {
      setBuError('Vui lòng chọn Vùng hoạt động');
      setTimeout(() => {
        editBuSelectRef.current?.focus();
        editBuSelectRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }
    setBuError(null);

    // Check Địa chỉ (address)
    if (!formData.address || formData.address.trim() === '') {
      const addressInput = document.getElementById('edit_address') as HTMLInputElement;
      addressInput?.focus();
      return;
    }

    // Check Trưởng trạm (manager_name)
    if (!formData.manager_name || formData.manager_name.trim() === '') {
      const managerInput = document.getElementById('edit_manager_name') as HTMLInputElement;
      managerInput?.focus();
      return;
    }

    // Check Số điện thoại (phone_number)
    if (!formData.phone_number || formData.phone_number.trim() === '') {
      const phoneInput = document.getElementById('edit_phone_number') as HTMLInputElement;
      phoneInput?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await areaService.updateHub(editingHub.id, formData);
      setHubs(hubs.map(h => h.id === editingHub.id ? updated : h));
      setIsEditDialogOpen(false);
      setEditingHub(null);
      setBuError(null);
      toast.success('Cập nhật thành công', {
        description: 'Thông tin trạm dịch vụ đã được cập nhật thành công.',
      });
    } catch (err) {
      console.error('Error updating hub:', err);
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
    setEditingHub(null);
    setBuError(null);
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
    setBuError(null);
    setIsCreateDialogOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate fields in order: code -> name -> bu_id -> address -> manager_name -> phone_number
    
    // Check Mã trạm (code)
    if (!formData.code || formData.code.trim() === '') {
      const codeInput = document.getElementById('create_code') as HTMLInputElement;
      codeInput?.focus();
      return;
    }

    // Check Tên trạm (name)
    if (!formData.name || formData.name.trim() === '') {
      const nameInput = document.getElementById('create_name') as HTMLInputElement;
      nameInput?.focus();
      return;
    }

    // Check Vùng hoạt động (bu_id)
    if (!formData.bu_id || formData.bu_id === 0) {
      setBuError('Vui lòng chọn Vùng hoạt động');
      setTimeout(() => {
        buSelectRef.current?.focus();
        buSelectRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }
    setBuError(null);

    // Check Địa chỉ (address)
    if (!formData.address || formData.address.trim() === '') {
      const addressInput = document.getElementById('create_address') as HTMLInputElement;
      addressInput?.focus();
      return;
    }

    // Check Trưởng trạm (manager_name)
    if (!formData.manager_name || formData.manager_name.trim() === '') {
      const managerInput = document.getElementById('create_manager_name') as HTMLInputElement;
      managerInput?.focus();
      return;
    }

    // Check Số điện thoại (phone_number)
    if (!formData.phone_number || formData.phone_number.trim() === '') {
      const phoneInput = document.getElementById('create_phone_number') as HTMLInputElement;
      phoneInput?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const newHub = await areaService.createHub(formData);
      
      // Add the new hub to the list
      setHubs([newHub, ...hubs]);
      
      setIsCreateDialogOpen(false);
      setBuError(null);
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
    setBuError(null);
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

  // Filter hubs based on search term only (status is already filtered by API)
  const filteredHubs = (hubs || []).filter(hub =>
    hub?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub?.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub?.bu_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub?.type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate pagination
  const totalItems = filteredHubs.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedHubs = filteredHubs.slice(startIndex, endIndex);

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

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
              filteredHubs.length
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
              placeholder="Tìm kiếm theo tên trạm, mã trạm"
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
          ) : paginatedHubs.length === 0 ? (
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
                    <TableHead>Vùng hoạt động</TableHead>
                    <TableHead>Loại trạm</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Thời gian tạo</TableHead>
                           <TableHead className="w-40 text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedHubs.map((hub) => (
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
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetail(hub)}
                            className="border-blue-200 text-blue-700 hover:bg-blue-50"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(hub)}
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
              
              <div className="text-sm text-green-600 mt-2 text-center">
                Hiển thị {startIndex + 1} -{" "}
                {Math.min(endIndex, totalItems)} trong tổng số{" "}
                {totalItems} trạm dịch vụ
              </div>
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
                <Label htmlFor="create_bu_id">Vùng hoạt động *</Label>
                <Select
                  value={formData.bu_id.toString()}
                  onValueChange={(value) => {
                    setFormData({ ...formData, bu_id: parseInt(value) || 0 });
                    if (buError) {
                      setBuError(null);
                    }
                  }}
                >
                  <SelectTrigger 
                    ref={buSelectRef}
                    className={`mt-1 ${buError ? 'border-red-500' : ''}`}
                  >
                    <SelectValue placeholder="Chọn Vùng hoạt động" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessUnits.map((bu) => (
                      <SelectItem key={bu.id} value={bu.id}>
                        {bu.code} - {bu.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {buError && (
                  <p className="text-sm text-red-500 mt-1">{buError}</p>
                )}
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
              <Label htmlFor="create_address">Địa chỉ *</Label>
              <Input
                id="create_address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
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
                <Label htmlFor="create_manager_name">Trưởng trạm *</Label>
                <Input
                  id="create_manager_name"
                  value={formData.manager_name}
                  onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
                  required
                  className="mt-1"
                  placeholder="Nhập tên trưởng trạm"
                />
              </div>
              <div>
                <Label htmlFor="create_phone_number">Số điện thoại *</Label>
                <Input
                  id="create_phone_number"
                  value={formData.phone_number}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  required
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
                <Label htmlFor="edit_bu_id">Vùng hoạt động *</Label>
                <Select
                  value={formData.bu_id.toString()}
                  onValueChange={(value) => {
                    setFormData({ ...formData, bu_id: parseInt(value) || 0 });
                    if (buError) {
                      setBuError(null);
                    }
                  }}
                >
                  <SelectTrigger 
                    ref={editBuSelectRef}
                    className={`mt-1 ${buError ? 'border-red-500' : ''}`}
                  >
                    <SelectValue placeholder="Chọn Vùng hoạt động" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessUnits.map((bu) => (
                      <SelectItem key={bu.id} value={bu.id}>
                        {bu.code} - {bu.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {buError && (
                  <p className="text-sm text-red-500 mt-1">{buError}</p>
                )}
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
              <Label htmlFor="edit_address">Địa chỉ *</Label>
              <Input
                id="edit_address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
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
                <Label htmlFor="edit_manager_name">Trưởng trạm *</Label>
                <Input
                  id="edit_manager_name"
                  value={formData.manager_name}
                  onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })}
                  required
                  className="mt-1"
                  placeholder="Nhập tên trưởng trạm"
                />
              </div>
              <div>
                <Label htmlFor="edit_phone_number">Số điện thoại *</Label>
                <Input
                  id="edit_phone_number"
                  value={formData.phone_number}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  required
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

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-bold text-green-800">
                  Chi tiết trạm dịch vụ
                </DialogTitle>
                <DialogDescription>
                  Thông tin chi tiết về trạm dịch vụ
                </DialogDescription>
              </div>
              {selectedHub && (
                <div>
                  {getStatusBadge(selectedHub.status)}
                </div>
              )}
            </div>
          </DialogHeader>

          {selectedHub && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                  <Building2 className="w-5 h-5 mr-2" />
                  Thông tin cơ bản
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-gray-500">ID</Label>
                    <p className="font-medium text-gray-900">{selectedHub.id}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Mã trạm</Label>
                    <p className="font-medium text-gray-900 font-mono">{selectedHub.code}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Tên trạm</Label>
                    <p className="font-medium text-gray-900">{selectedHub.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Vùng hoạt động</Label>
                    <p className="font-medium text-gray-900 font-mono">{getBUCode(selectedHub.bu_id)}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Loại trạm</Label>
                    <p className="font-medium text-gray-900">
                      <Badge variant="outline">{getHubTypeLabel(selectedHub.type)}</Badge>
                    </p>
                  </div>
                </div>
              </div>

              {/* Location Information */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Thông tin địa điểm
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label className="text-sm text-gray-500">Địa chỉ</Label>
                    <p className="font-medium text-gray-900">{selectedHub.address || 'Chưa có'}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Vĩ độ (Latitude)</Label>
                    <p className="font-medium text-gray-900">
                      {selectedHub.latitude ? selectedHub.latitude.toFixed(6) : 'Chưa có'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Kinh độ (Longitude)</Label>
                    <p className="font-medium text-gray-900">
                      {selectedHub.longitude ? selectedHub.longitude.toFixed(6) : 'Chưa có'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Thông tin liên hệ
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-gray-500 flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      Trưởng trạm
                    </Label>
                    <p className="font-medium text-gray-900">{selectedHub.manager_name || 'Chưa có'}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500 flex items-center">
                      <Phone className="w-4 h-4 mr-1" />
                      Số điện thoại
                    </Label>
                    <p className="font-medium text-gray-900">{selectedHub.phone_number || 'Chưa có'}</p>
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
                    <p className="font-medium text-gray-900">{formatDate(selectedHub.created_at)}</p>
                  </div>
                  {selectedHub.updated_at && (
                    <div>
                      <Label className="text-sm text-gray-500">Ngày cập nhật</Label>
                      <p className="font-medium text-gray-900">{formatDate(selectedHub.updated_at)}</p>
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
            {selectedHub && (
              <Button
                onClick={() => {
                  setIsDetailDialogOpen(false);
                  handleEdit(selectedHub);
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
