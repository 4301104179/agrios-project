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
  PaginationEllipsis,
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
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Plus, 
  Search,
  Users,
  UserPlus,
  MapPin,
  Phone,
  CreditCard,
  Calendar,
  Edit,
  Trash2
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface PotentialCustomer {
  id: string;
  customerCode: string;
  fullName: string;
  phoneNumber: string;
  idNumber: string;
  investmentArea: string;
  agriculturalOfficer: string;
  registrationDate: string;
  status: 'new' | 'contacted' | 'interested' | 'qualified';
}

// Mock data
const mockCustomers: PotentialCustomer[] = [
  {
    id: '1',
    customerCode: 'KH001',
    fullName: 'Nguyễn Văn An',
    phoneNumber: '0912345678',
    idNumber: '123456789012',
    investmentArea: 'Đồng bằng sông Cửu Long',
    agriculturalOfficer: 'Trần Thị Bình',
    registrationDate: '2024-01-15',
    status: 'new'
  },
  {
    id: '2',
    customerCode: 'KH002',
    fullName: 'Lê Thị Hoa',
    phoneNumber: '0987654321',
    idNumber: '987654321098',
    investmentArea: 'Tây Nguyên',
    agriculturalOfficer: 'Phạm Văn Cường',
    registrationDate: '2024-01-20',
    status: 'contacted'
  },
  {
    id: '3',
    customerCode: 'KH003',
    fullName: 'Trần Minh Đức',
    phoneNumber: '0901234567',
    idNumber: '456789123456',
    investmentArea: 'Đồng bằng sông Hồng',
    agriculturalOfficer: 'Nguyễn Thị Mai',
    registrationDate: '2024-01-25',
    status: 'interested'
  },
  {
    id: '4',
    customerCode: 'KH004',
    fullName: 'Phạm Thị Lan',
    phoneNumber: '0976543210',
    idNumber: '789123456789',
    investmentArea: 'Miền Trung',
    agriculturalOfficer: 'Lê Văn Hùng',
    registrationDate: '2024-02-01',
    status: 'qualified'
  },
  {
    id: '5',
    customerCode: 'KH005',
    fullName: 'Hoàng Văn Nam',
    phoneNumber: '0965432109',
    idNumber: '321654987321',
    investmentArea: 'Đồng bằng sông Cửu Long',
    agriculturalOfficer: 'Trần Thị Bình',
    registrationDate: '2024-02-05',
    status: 'new'
  },
  {
    id: '6',
    customerCode: 'KH006',
    fullName: 'Vũ Thị Hương',
    phoneNumber: '0954321098',
    idNumber: '654987321654',
    investmentArea: 'Tây Nguyên',
    agriculturalOfficer: 'Phạm Văn Cường',
    registrationDate: '2024-02-10',
    status: 'contacted'
  },
  {
    id: '7',
    customerCode: 'KH007',
    fullName: 'Đặng Minh Tuấn',
    phoneNumber: '0943210987',
    idNumber: '987321654987',
    investmentArea: 'Đồng bằng sông Hồng',
    agriculturalOfficer: 'Nguyễn Thị Mai',
    registrationDate: '2024-02-15',
    status: 'interested'
  },
  {
    id: '8',
    customerCode: 'KH008',
    fullName: 'Bùi Thị Ngọc',
    phoneNumber: '0932109876',
    idNumber: '159753486159',
    investmentArea: 'Miền Trung',
    agriculturalOfficer: 'Lê Văn Hùng',
    registrationDate: '2024-02-20',
    status: 'qualified'
  }
];

const ITEMS_PER_PAGE = 5;

export default function PotentialCustomers() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<PotentialCustomer[]>(mockCustomers);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<PotentialCustomer | null>(null);
  const [formData, setFormData] = useState({
    customerCode: '',
    fullName: '',
    phoneNumber: '',
    idNumber: '',
    investmentArea: '',
    agriculturalOfficer: '',
    registrationDate: '',
    status: 'new' as PotentialCustomer['status']
  });

  // Function to get investment area based on user role
  const getInvestmentArea = (originalArea: string) => {
    if (user?.role === 'user') {
      return 'Tây Ninh';
    }
    return originalArea;
  };

  const filteredCustomers = customers.filter(customer =>
    customer.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.customerCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phoneNumber.includes(searchTerm) ||
    customer.investmentArea.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentCustomers = filteredCustomers.slice(startIndex, endIndex);

  const getStatusBadge = (status: PotentialCustomer['status']) => {
    const statusConfig = {
      new: { label: 'Mới', variant: 'default' as const, color: 'bg-blue-100 text-blue-800' },
      contacted: { label: 'Đã liên hệ', variant: 'secondary' as const, color: 'bg-yellow-100 text-yellow-800' },
      interested: { label: 'Quan tâm', variant: 'default' as const, color: 'bg-green-100 text-green-800' },
      qualified: { label: 'Đủ điều kiện', variant: 'default' as const, color: 'bg-purple-100 text-purple-800' }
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

  const resetForm = () => {
    setFormData({
      customerCode: '',
      fullName: '',
      phoneNumber: '',
      idNumber: '',
      investmentArea: '',
      agriculturalOfficer: '',
      registrationDate: '',
      status: 'new'
    });
  };

  const handleAdd = () => {
    const newCustomer: PotentialCustomer = {
      id: Date.now().toString(),
      ...formData,
      investmentArea: user?.role === 'user' ? 'Tây Ninh' : formData.investmentArea
    };
    setCustomers([...customers, newCustomer]);
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleEdit = (customer: PotentialCustomer) => {
    setEditingCustomer(customer);
    setFormData({
      customerCode: customer.customerCode,
      fullName: customer.fullName,
      phoneNumber: customer.phoneNumber,
      idNumber: customer.idNumber,
      investmentArea: user?.role === 'user' ? 'Tây Ninh' : customer.investmentArea,
      agriculturalOfficer: customer.agriculturalOfficer,
      registrationDate: customer.registrationDate,
      status: customer.status
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = () => {
    if (editingCustomer) {
      setCustomers(customers.map(customer =>
        customer.id === editingCustomer.id
          ? { 
              ...customer, 
              ...formData,
              investmentArea: user?.role === 'user' ? 'Tây Ninh' : formData.investmentArea
            }
          : customer
      ));
      setIsEditDialogOpen(false);
      setEditingCustomer(null);
      resetForm();
    }
  };

  const handleDelete = (id: string) => {
    setCustomers(customers.filter(customer => customer.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <UserPlus className="w-6 h-6 mr-2" />
            Khách hàng tiềm năng
          </h1>
          <p className="text-green-600">Quản lý danh sách khách hàng tiềm năng và theo dõi trạng thái</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Thêm khách hàng
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Thêm khách hàng tiềm năng mới</DialogTitle>
              <DialogDescription>
                Nhập thông tin khách hàng tiềm năng mới vào hệ thống.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="customerCode" className="text-right">
                  Mã KH
                </Label>
                <Input
                  id="customerCode"
                  value={formData.customerCode}
                  onChange={(e) => setFormData({...formData, customerCode: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="fullName" className="text-right">
                  Họ và tên
                </Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phoneNumber" className="text-right">
                  Số điện thoại
                </Label>
                <Input
                  id="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="idNumber" className="text-right">
                  CCCD/CMND
                </Label>
                <Input
                  id="idNumber"
                  value={formData.idNumber}
                  onChange={(e) => setFormData({...formData, idNumber: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="investmentArea" className="text-right">
                  Khu vực đầu tư
                </Label>
                <Input
                  id="investmentArea"
                  value={formData.investmentArea}
                  onChange={(e) => setFormData({...formData, investmentArea: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="agriculturalOfficer" className="text-right">
                  Cán bộ nông vụ
                </Label>
                <Input
                  id="agriculturalOfficer"
                  value={formData.agriculturalOfficer}
                  onChange={(e) => setFormData({...formData, agriculturalOfficer: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="registrationDate" className="text-right">
                  Ngày đăng ký
                </Label>
                <Input
                  id="registrationDate"
                  type="date"
                  value={formData.registrationDate}
                  onChange={(e) => setFormData({...formData, registrationDate: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                  Trạng thái
                </Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value as PotentialCustomer['status']})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">Mới</SelectItem>
                    <SelectItem value="contacted">Đã liên hệ</SelectItem>
                    <SelectItem value="interested">Quan tâm</SelectItem>
                    <SelectItem value="qualified">Đủ điều kiện</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="button" onClick={handleAdd} className="bg-green-600 hover:bg-green-700">
                Thêm khách hàng
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng khách hàng
            </CardTitle>
            <Users className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{customers.length}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Mới
            </CardTitle>
            <UserPlus className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {customers.filter(c => c.status === 'new').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Quan tâm
            </CardTitle>
            <Users className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {customers.filter(c => c.status === 'interested').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đủ điều kiện
            </CardTitle>
            <Users className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {customers.filter(c => c.status === 'qualified').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customer Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách khách hàng tiềm năng</CardTitle>
          <CardDescription>
            Quản lý và theo dõi thông tin khách hàng tiềm năng
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm theo tên, mã KH, SĐT, khu vực..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to first page when searching
              }}
              className="max-w-sm border-green-200"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã KH</TableHead>
                <TableHead>Họ và tên</TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <Phone className="w-4 h-4 mr-1" />
                    Số điện thoại
                  </div>
                </TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <CreditCard className="w-4 h-4 mr-1" />
                    CCCD/CMND
                  </div>
                </TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    Khu vực đầu tư
                  </div>
                </TableHead>
                <TableHead>Cán bộ nông vụ</TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Ngày đăng ký
                  </div>
                </TableHead>
                {/* <TableHead>Trạng thái</TableHead> */}
                <TableHead>Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentCustomers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium text-green-700">
                    {customer.customerCode}
                  </TableCell>
                  <TableCell className="font-medium">{customer.fullName}</TableCell>
                  <TableCell>{customer.phoneNumber}</TableCell>
                  <TableCell className="font-mono text-sm">{customer.idNumber}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1 text-green-600" />
                      {getInvestmentArea(customer.investmentArea)}
                    </div>
                  </TableCell>
                  <TableCell>{customer.agriculturalOfficer}</TableCell>
                  <TableCell>{formatDate(customer.registrationDate)}</TableCell>
                  {/* <TableCell>{getStatusBadge(customer.status)}</TableCell> */}
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(customer)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                            <AlertDialogDescription>
                              Bạn có chắc chắn muốn xóa khách hàng "{customer.fullName}"? 
                              Hành động này không thể hoàn tác.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Hủy</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(customer.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Xóa
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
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
                Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredCustomers.length)} trong tổng số {filteredCustomers.length} khách hàng
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa thông tin khách hàng</DialogTitle>
            <DialogDescription>
              Cập nhật thông tin khách hàng tiềm năng.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-customerCode" className="text-right">
                Mã KH
              </Label>
              <Input
                id="edit-customerCode"
                value={formData.customerCode}
                onChange={(e) => setFormData({...formData, customerCode: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-fullName" className="text-right">
                Họ và tên
              </Label>
              <Input
                id="edit-fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-phoneNumber" className="text-right">
                Số điện thoại
              </Label>
              <Input
                id="edit-phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-idNumber" className="text-right">
                CCCD/CMND
              </Label>
              <Input
                id="edit-idNumber"
                value={formData.idNumber}
                onChange={(e) => setFormData({...formData, idNumber: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-investmentArea" className="text-right">
                Khu vực đầu tư
              </Label>
              <Input
                id="edit-investmentArea"
                value={formData.investmentArea}
                onChange={(e) => setFormData({...formData, investmentArea: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-agriculturalOfficer" className="text-right">
                Cán bộ nông vụ
              </Label>
              <Input
                id="edit-agriculturalOfficer"
                value={formData.agriculturalOfficer}
                onChange={(e) => setFormData({...formData, agriculturalOfficer: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-registrationDate" className="text-right">
                Ngày đăng ký
              </Label>
              <Input
                id="edit-registrationDate"
                type="date"
                value={formData.registrationDate}
                onChange={(e) => setFormData({...formData, registrationDate: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-status" className="text-right">
                Trạng thái
              </Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value as PotentialCustomer['status']})}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">Mới</SelectItem>
                  <SelectItem value="contacted">Đã liên hệ</SelectItem>
                  <SelectItem value="interested">Quan tâm</SelectItem>
                  <SelectItem value="qualified">Đủ điều kiện</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Hủy
            </Button>
            <Button type="button" onClick={handleUpdate} className="bg-green-600 hover:bg-green-700">
              Cập nhật
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}