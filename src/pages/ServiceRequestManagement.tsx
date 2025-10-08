import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Plus, 
  Search,
  ClipboardList,
  Settings,
  Users,
  Building,
  Clock,
  Edit,
  Trash2,
  Calendar,
  User,
  Wrench
} from 'lucide-react';

interface ServiceRequest {
  id: string;
  requestCode: string;
  serviceType: string;
  workDescription: string;
  executionTime: string;
  customer: string;
  contractor: string;
  status: 'pending' | 'in_progress' | 'pending_acceptance' | 'accepted'; // 'approved' | 'completed' | 'cancelled' - temporarily commented
}

// Mock data
const mockServiceRequests: ServiceRequest[] = [
  {
    id: '1',
    requestCode: 'YC001',
    serviceType: 'Tư vấn kỹ thuật',
    workDescription: 'Tư vấn kỹ thuật trồng lúa theo phương pháp hữu cơ',
    executionTime: '2024-03-15',
    customer: 'Nguyễn Văn An',
    contractor: 'Công ty TNHH Kỹ thuật Nông nghiệp',
    status: 'pending'
  },
  {
    id: '2',
    requestCode: 'YC002',
    serviceType: 'Xây dựng hạ tầng',
    workDescription: 'Xây dựng hệ thống tưới nhỏ giọt cho 5 hecta',
    executionTime: '2024-03-20',
    customer: 'Lê Thị Hoa',
    contractor: 'Công ty TNHH Xây dựng An Phát',
    status: 'in_progress' // was 'approved'
  },
  {
    id: '3',
    requestCode: 'YC003',
    serviceType: 'Cung cấp thiết bị',
    workDescription: 'Cung cấp và lắp đặt máy phun thuốc tự động',
    executionTime: '2024-03-25',
    customer: 'Trần Minh Đức',
    contractor: 'Công ty TNHH Máy móc Nông nghiệp',
    status: 'in_progress'
  },
  {
    id: '4',
    requestCode: 'YC004',
    serviceType: 'Bảo trì thiết bị',
    workDescription: 'Bảo trì và sửa chữa hệ thống tưới tự động',
    executionTime: '2024-03-30',
    customer: 'Phạm Thị Lan',
    contractor: 'Công ty CP Nông nghiệp Xanh',
    status: 'accepted' // was 'completed'
  },
  {
    id: '5',
    requestCode: 'YC005',
    serviceType: 'Đào tạo',
    workDescription: 'Đào tạo kỹ thuật sử dụng phân bón sinh học',
    executionTime: '2024-04-05',
    customer: 'Hoàng Văn Nam',
    contractor: 'Công ty CP Phân bón Sinh học',
    status: 'pending_acceptance' // was 'cancelled'
  },
  {
    id: '6',
    requestCode: 'YC006',
    serviceType: 'Kiểm định chất lượng',
    workDescription: 'Kiểm định chất lượng đất và nước tưới',
    executionTime: '2024-04-10',
    customer: 'Vũ Thị Hương',
    contractor: 'Công ty TNHH Kỹ thuật Nông nghiệp',
    status: 'in_progress' // was 'approved'
  },
  {
    id: '7',
    requestCode: 'YC007',
    serviceType: 'Cung cấp vật tư',
    workDescription: 'Cung cấp giống cây trồng chất lượng cao',
    executionTime: '2024-04-15',
    customer: 'Đặng Minh Tuấn',
    contractor: 'Công ty CP Giống cây trồng',
    status: 'in_progress'
  },
  {
    id: '8',
    requestCode: 'YC008',
    serviceType: 'Tư vấn kinh doanh',
    workDescription: 'Tư vấn kế hoạch kinh doanh nông sản',
    executionTime: '2024-04-20',
    customer: 'Bùi Thị Ngọc',
    contractor: 'Công ty TNHH Kỹ thuật Nông nghiệp',
    status: 'pending'
  }
];

const ITEMS_PER_PAGE = 5;

export default function ServiceRequestManagement() {
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(mockServiceRequests);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<ServiceRequest | null>(null);
  const [formData, setFormData] = useState({
    requestCode: '',
    serviceType: '',
    workDescription: '',
    executionTime: '',
    customer: '',
    contractor: '',
    status: 'pending' as ServiceRequest['status']
  });

  const filteredRequests = serviceRequests.filter(request =>
    request.requestCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.serviceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.workDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.contractor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredRequests.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentRequests = filteredRequests.slice(startIndex, endIndex);

  const getStatusBadge = (status: ServiceRequest['status']) => {
    const statusConfig = {
      pending: { label: 'Chờ xác nhận', color: 'bg-yellow-100 text-yellow-800' },
      in_progress: { label: 'Đang thực hiện', color: 'bg-blue-100 text-blue-800' },
      pending_acceptance: { label: 'Chờ nghiệm thu', color: 'bg-purple-100 text-purple-800' },
      accepted: { label: 'Đã nghiệm thu', color: 'bg-green-100 text-green-800' }
      // approved: { label: 'Đã duyệt', color: 'bg-blue-100 text-blue-800' },
      // completed: { label: 'Hoàn thành', color: 'bg-green-100 text-green-800' },
      // cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-800' }
    };

    const config = statusConfig[status];
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const handleOpenDialog = (request?: ServiceRequest) => {
    if (request) {
      setEditingRequest(request);
      setFormData({
        requestCode: request.requestCode,
        serviceType: request.serviceType,
        workDescription: request.workDescription,
        executionTime: request.executionTime,
        customer: request.customer,
        contractor: request.contractor,
        status: request.status
      });
    } else {
      setEditingRequest(null);
      setFormData({
        requestCode: '',
        serviceType: '',
        workDescription: '',
        executionTime: '',
        customer: '',
        contractor: '',
        status: 'pending'
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (editingRequest) {
      // Update existing request
      setServiceRequests(prev => prev.map(request => 
        request.id === editingRequest.id 
          ? { ...request, ...formData }
          : request
      ));
    } else {
      // Add new request
      const newRequest: ServiceRequest = {
        id: Date.now().toString(),
        ...formData
      };
      setServiceRequests(prev => [...prev, newRequest]);
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    setServiceRequests(prev => prev.filter(request => request.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <ClipboardList className="w-6 h-6 mr-2" />
            Quản lý yêu cầu dịch vụ
          </h1>
          <p className="text-green-600">Quản lý danh sách yêu cầu dịch vụ và theo dõi tiến độ thực hiện</p>
        </div>
        {/* <Button 
          className="bg-green-600 hover:bg-green-700"
          onClick={() => handleOpenDialog()}
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm yêu cầu
        </Button> */}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng yêu cầu
            </CardTitle>
            <ClipboardList className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{serviceRequests.length}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Chờ xác nhận
            </CardTitle>
            <Clock className="w-4 h-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {serviceRequests.filter(r => r.status === 'pending').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đang thực hiện
            </CardTitle>
            <Settings className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {serviceRequests.filter(r => r.status === 'in_progress').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đã nghiệm thu
            </CardTitle>
            <Users className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {serviceRequests.filter(r => r.status === 'accepted').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Chờ nghiệm thu
            </CardTitle>
            <Building className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {serviceRequests.filter(r => r.status === 'pending_acceptance').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Service Request Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách yêu cầu dịch vụ</CardTitle>
          <CardDescription>
            Quản lý và theo dõi thông tin yêu cầu dịch vụ và tiến độ thực hiện
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm theo mã yêu cầu, loại dịch vụ, khách hàng, nhà thầu..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="max-w-sm border-green-200"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã yêu cầu</TableHead>
                <TableHead>Loại dịch vụ</TableHead>
                <TableHead>Công việc</TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Thời gian thực hiện
                  </div>
                </TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-1" />
                    Khách hàng
                  </div>
                </TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <Building className="w-4 h-4 mr-1" />
                    Nhà thầu
                  </div>
                </TableHead>
                <TableHead>Trạng thái</TableHead>
                {/* <TableHead>Thao tác</TableHead> */}
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium text-green-700">
                    {request.requestCode}
                  </TableCell>
                  <TableCell className="font-medium">{request.serviceType}</TableCell>
                  <TableCell className="max-w-xs truncate" title={request.workDescription}>
                    {request.workDescription}
                  </TableCell>
                  <TableCell>{formatDate(request.executionTime)}</TableCell>
                  <TableCell>{request.customer}</TableCell>
                  <TableCell className="max-w-xs truncate" title={request.contractor}>
                    {request.contractor}
                  </TableCell>
                  <TableCell>{getStatusBadge(request.status)}</TableCell>
                  {/* <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDialog(request)}
                        className="border-green-200 text-green-700 hover:bg-green-50"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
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
                              Bạn có chắc chắn muốn xóa yêu cầu dịch vụ "{request.requestCode}" không? 
                              Hành động này không thể hoàn tác.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Hủy</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(request.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Xóa
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell> */}
                </TableRow>
              ))}
            </TableBody>
          </Table>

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
                Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredRequests.length)} trong tổng số {filteredRequests.length} yêu cầu
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingRequest ? 'Sửa thông tin yêu cầu dịch vụ' : 'Thêm yêu cầu dịch vụ mới'}
            </DialogTitle>
            <DialogDescription>
              {editingRequest ? 'Cập nhật thông tin yêu cầu dịch vụ' : 'Nhập thông tin yêu cầu dịch vụ mới'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="requestCode" className="text-right">
                Mã yêu cầu
              </Label>
              <Input
                id="requestCode"
                value={formData.requestCode}
                onChange={(e) => setFormData(prev => ({ ...prev, requestCode: e.target.value }))}
                className="col-span-3"
                placeholder="YC001"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="serviceType" className="text-right">
                Loại dịch vụ
              </Label>
              <Input
                id="serviceType"
                value={formData.serviceType}
                onChange={(e) => setFormData(prev => ({ ...prev, serviceType: e.target.value }))}
                className="col-span-3"
                placeholder="Tư vấn kỹ thuật, Xây dựng..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="workDescription" className="text-right">
                Công việc
              </Label>
              <Input
                id="workDescription"
                value={formData.workDescription}
                onChange={(e) => setFormData(prev => ({ ...prev, workDescription: e.target.value }))}
                className="col-span-3"
                placeholder="Mô tả công việc cần thực hiện..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="executionTime" className="text-right">
                Thời gian thực hiện
              </Label>
              <Input
                id="executionTime"
                type="date"
                value={formData.executionTime}
                onChange={(e) => setFormData(prev => ({ ...prev, executionTime: e.target.value }))}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="customer" className="text-right">
                Khách hàng
              </Label>
              <Input
                id="customer"
                value={formData.customer}
                onChange={(e) => setFormData(prev => ({ ...prev, customer: e.target.value }))}
                className="col-span-3"
                placeholder="Tên khách hàng..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="contractor" className="text-right">
                Nhà thầu
              </Label>
              <Input
                id="contractor"
                value={formData.contractor}
                onChange={(e) => setFormData(prev => ({ ...prev, contractor: e.target.value }))}
                className="col-span-3"
                placeholder="Tên nhà thầu..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Trạng thái
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value: ServiceRequest['status']) => 
                  setFormData(prev => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Chờ xác nhận</SelectItem>
                  <SelectItem value="in_progress">Đang thực hiện</SelectItem>
                  <SelectItem value="pending_acceptance">Chờ nghiệm thu</SelectItem>
                  <SelectItem value="accepted">Đã nghiệm thu</SelectItem>
                  {/* <SelectItem value="approved">Đã duyệt</SelectItem> */}
                  {/* <SelectItem value="completed">Hoàn thành</SelectItem> */}
                  {/* <SelectItem value="cancelled">Đã hủy</SelectItem> */}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" onClick={handleSave} className="bg-green-600 hover:bg-green-700">
              {editingRequest ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}