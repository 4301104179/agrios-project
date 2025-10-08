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
  Users,
  Building,
  Phone,
  FileText,
  Settings,
  Edit,
  Trash2
} from 'lucide-react';

interface Contractor {
  id: string;
  contractorCode: string;
  fullName: string;
  phoneNumber: string;
  contractCode: string;
  service: string;
  status: 'active' | 'inactive'; // 'pending' | 'completed' - temporarily commented
}

// Mock data
const mockContractors: Contractor[] = [
  {
    id: '1',
    contractorCode: 'NT001',
    fullName: 'Công ty TNHH Xây dựng An Phát',
    phoneNumber: '0912345678',
    contractCode: 'HD001',
    service: 'Xây dựng hạ tầng nông nghiệp',
    status: 'active'
  },
  {
    id: '2',
    contractorCode: 'NT002',
    fullName: 'Công ty CP Nông nghiệp Xanh',
    phoneNumber: '0987654321',
    contractCode: 'HD002',
    service: 'Cung cấp thiết bị tưới tiêu',
    status: 'inactive' // was 'completed'
  },
  {
    id: '3',
    contractorCode: 'NT003',
    fullName: 'Công ty TNHH Kỹ thuật Nông nghiệp',
    phoneNumber: '0901234567',
    contractCode: 'HD003',
    service: 'Tư vấn kỹ thuật canh tác',
    status: 'inactive' // was 'pending'
  },
  {
    id: '4',
    contractorCode: 'NT004',
    fullName: 'Công ty CP Phân bón Sinh học',
    phoneNumber: '0976543210',
    contractCode: 'HD004',
    service: 'Cung cấp phân bón hữu cơ',
    status: 'active'
  },
  {
    id: '5',
    contractorCode: 'NT005',
    fullName: 'Công ty TNHH Máy móc Nông nghiệp',
    phoneNumber: '0965432109',
    contractCode: 'HD005',
    service: 'Cho thuê máy móc nông nghiệp',
    status: 'inactive'
  },
  {
    id: '6',
    contractorCode: 'NT006',
    fullName: 'Công ty CP Giống cây trồng',
    phoneNumber: '0954321098',
    contractCode: 'HD006',
    service: 'Cung cấp giống cây trồng',
    status: 'active'
  }
];

const ITEMS_PER_PAGE = 5;

export default function ContractorManagement() {
  const [contractors, setContractors] = useState<Contractor[]>(mockContractors);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContractor, setEditingContractor] = useState<Contractor | null>(null);
  const [formData, setFormData] = useState({
    contractorCode: '',
    fullName: '',
    phoneNumber: '',
    contractCode: '',
    service: '',
    status: 'active' as Contractor['status']
  });

  const filteredContractors = contractors.filter(contractor =>
    contractor.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contractor.contractorCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contractor.phoneNumber.includes(searchTerm) ||
    contractor.contractCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contractor.service.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredContractors.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentContractors = filteredContractors.slice(startIndex, endIndex);

  const getStatusBadge = (status: Contractor['status']) => {
    const statusConfig = {
      active: { label: 'Đang hoạt động', color: 'bg-green-100 text-green-800' },
      inactive: { label: 'Dừng hoạt động', color: 'bg-red-100 text-red-800' }
      // completed: { label: 'Hoàn thành', color: 'bg-blue-100 text-blue-800' },
      // pending: { label: 'Chờ duyệt', color: 'bg-yellow-100 text-yellow-800' }
    };

    const config = statusConfig[status];
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const handleOpenDialog = (contractor?: Contractor) => {
    if (contractor) {
      setEditingContractor(contractor);
      setFormData({
        contractorCode: contractor.contractorCode,
        fullName: contractor.fullName,
        phoneNumber: contractor.phoneNumber,
        contractCode: contractor.contractCode,
        service: contractor.service,
        status: contractor.status
      });
    } else {
      setEditingContractor(null);
      setFormData({
        contractorCode: '',
        fullName: '',
        phoneNumber: '',
        contractCode: '',
        service: '',
        status: 'active'
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (editingContractor) {
      // Update existing contractor
      setContractors(prev => prev.map(contractor => 
        contractor.id === editingContractor.id 
          ? { ...contractor, ...formData }
          : contractor
      ));
    } else {
      // Add new contractor
      const newContractor: Contractor = {
        id: Date.now().toString(),
        ...formData
      };
      setContractors(prev => [...prev, newContractor]);
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    setContractors(prev => prev.filter(contractor => contractor.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <Building className="w-6 h-6 mr-2" />
            Quản lý nhà thầu
          </h1>
          <p className="text-green-600">Quản lý danh sách nhà thầu và theo dõi hợp đồng dịch vụ</p>
        </div>
        {/* <Button 
          className="bg-green-600 hover:bg-green-700"
          onClick={() => handleOpenDialog()}
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm nhà thầu
        </Button> */}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng nhà thầu
            </CardTitle>
            <Building className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{contractors.length}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đang hoạt động
            </CardTitle>
            <Users className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {contractors.filter(c => c.status === 'active').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              {/* Hoàn thành */}
              Tổng dự án
            </CardTitle>
            <FileText className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {/* {contractors.filter(c => c.status === 'completed').length} */}
              0
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              {/* Chờ duyệt */}
              Tạm dừng
            </CardTitle>
            <Settings className="w-4 h-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {/* {contractors.filter(c => c.status === 'pending').length} */}
              0
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contractor Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách nhà thầu</CardTitle>
          <CardDescription>
            Quản lý và theo dõi thông tin nhà thầu và hợp đồng dịch vụ
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm theo tên, mã nhà thầu, SĐT, mã hợp đồng, dịch vụ..."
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
                <TableHead>Mã nhà thầu</TableHead>
                <TableHead>Họ tên</TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <Phone className="w-4 h-4 mr-1" />
                    Số điện thoại
                  </div>
                </TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <FileText className="w-4 h-4 mr-1" />
                    Mã hợp đồng
                  </div>
                </TableHead>
                <TableHead>Dịch vụ</TableHead>
                <TableHead>Trạng thái</TableHead>
                {/* <TableHead>Thao tác</TableHead> */}
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentContractors.map((contractor) => (
                <TableRow key={contractor.id}>
                  <TableCell className="font-medium text-green-700">
                    {contractor.contractorCode}
                  </TableCell>
                  <TableCell className="font-medium">{contractor.fullName}</TableCell>
                  <TableCell>{contractor.phoneNumber}</TableCell>
                  <TableCell className="font-mono text-sm">{contractor.contractCode}</TableCell>
                  <TableCell>{contractor.service}</TableCell>
                  <TableCell>{getStatusBadge(contractor.status)}</TableCell>
                  {/* <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDialog(contractor)}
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
                              Bạn có chắc chắn muốn xóa nhà thầu "{contractor.fullName}" không? 
                              Hành động này không thể hoàn tác.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Hủy</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(contractor.id)}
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
                Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredContractors.length)} trong tổng số {filteredContractors.length} nhà thầu
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingContractor ? 'Sửa thông tin nhà thầu' : 'Thêm nhà thầu mới'}
            </DialogTitle>
            <DialogDescription>
              {editingContractor ? 'Cập nhật thông tin nhà thầu và hợp đồng' : 'Nhập thông tin nhà thầu và hợp đồng mới'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="contractorCode" className="text-right">
                Mã nhà thầu
              </Label>
              <Input
                id="contractorCode"
                value={formData.contractorCode}
                onChange={(e) => setFormData(prev => ({ ...prev, contractorCode: e.target.value }))}
                className="col-span-3"
                placeholder="NT001"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fullName" className="text-right">
                Họ tên
              </Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                className="col-span-3"
                placeholder="Công ty TNHH..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phoneNumber" className="text-right">
                Số điện thoại
              </Label>
              <Input
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                className="col-span-3"
                placeholder="0912345678"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="contractCode" className="text-right">
                Mã hợp đồng
              </Label>
              <Input
                id="contractCode"
                value={formData.contractCode}
                onChange={(e) => setFormData(prev => ({ ...prev, contractCode: e.target.value }))}
                className="col-span-3"
                placeholder="HD001"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="service" className="text-right">
                Dịch vụ
              </Label>
              <Input
                id="service"
                value={formData.service}
                onChange={(e) => setFormData(prev => ({ ...prev, service: e.target.value }))}
                className="col-span-3"
                placeholder="Mô tả dịch vụ..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Trạng thái
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value: Contractor['status']) => 
                  setFormData(prev => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Đang hoạt động</SelectItem>
                  <SelectItem value="inactive">Dừng hoạt động</SelectItem>
                  {/* <SelectItem value="completed">Hoàn thành</SelectItem> */}
                  {/* <SelectItem value="pending">Chờ duyệt</SelectItem> */}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" onClick={handleSave} className="bg-green-600 hover:bg-green-700">
              {editingContractor ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}