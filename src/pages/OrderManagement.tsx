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
  ShoppingCart,
  Package,
  Users,
  FileText,
  Edit,
  Trash2,
  Hash,
  User,
  Eye,
  Phone,
  MapPin,
  Calendar,
  CheckCircle
} from 'lucide-react';

interface Order {
  id: string;
  orderCode: string;
  productCode: string;
  productName: string;
  quantity: number;
  unit: string;
  customer: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered'; // 'processing' | 'cancelled' - temporarily commented
  // Thông tin chi tiết
  unitPrice?: number;
  totalAmount?: number;
  stockAtStation?: number;
  totalStock?: number;
  phoneNumber?: string;
  deliveryAddress?: string;
  orderDate?: string;
  confirmDate?: string;
}

// Mock data
const mockOrders: Order[] = [
  {
    id: '1',
    orderCode: 'ABC-123',
    productCode: 'SKU-02923',
    productName: 'Mía giống M01',
    quantity: 2,
    unit: 'tấn',
    customer: 'Nguyễn Văn A',
    status: 'confirmed',
    unitPrice: 2000000,
    totalAmount: 4000000,
    stockAtStation: 3,
    totalStock: 10,
    phoneNumber: '0912123123',
    deliveryAddress: 'Đông Lợi, xã Tân Đông, huyện Tân Châu, Tỉnh Tây Ninh, Viet Nam',
    orderDate: '07/10/2025 - 09:00',
    confirmDate: '07/10/2025 - 12:00'
  },
  {
    id: '2',
    orderCode: 'DH002',
    productCode: 'SP002',
    productName: 'Hạt giống lúa ST25',
    quantity: 100,
    unit: 'Kg',
    customer: 'Lê Thị Hoa',
    status: 'shipped' // was 'processing'
  },
  {
    id: '3',
    orderCode: 'DH003',
    productCode: 'SP003',
    productName: 'Thuốc trừ sâu sinh học',
    quantity: 20,
    unit: 'Lít',
    customer: 'Trần Minh Đức',
    status: 'shipped'
  },
  {
    id: '4',
    orderCode: 'DH004',
    productCode: 'SP004',
    productName: 'Máy phun thuốc trừ sâu',
    quantity: 2,
    unit: 'Cái',
    customer: 'Phạm Thị Lan',
    status: 'delivered'
  },
  {
    id: '5',
    orderCode: 'DH005',
    productCode: 'SP005',
    productName: 'Hệ thống tưới nhỏ giọt',
    quantity: 1,
    unit: 'Bộ',
    customer: 'Hoàng Văn Nam',
    status: 'delivered' // was 'cancelled'
  },
  {
    id: '6',
    orderCode: 'DH006',
    productCode: 'SP006',
    productName: 'Phân vi sinh vật',
    quantity: 30,
    unit: 'Bao',
    customer: 'Vũ Thị Hương',
    status: 'shipped' // was 'processing'
  },
  {
    id: '7',
    orderCode: 'DH007',
    productCode: 'SP007',
    productName: 'Máy cắt cỏ cầm tay',
    quantity: 3,
    unit: 'Cái',
    customer: 'Đặng Minh Tuấn',
    status: 'delivered'
  },
  {
    id: '8',
    orderCode: 'DH008',
    productCode: 'SP008',
    productName: 'Hạt giống rau xanh',
    quantity: 25,
    unit: 'Gói',
    customer: 'Bùi Thị Ngọc',
    status: 'pending'
  }
];

const ITEMS_PER_PAGE = 5;

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [formData, setFormData] = useState({
    orderCode: '',
    productCode: '',
    productName: '',
    quantity: 0,
    unit: '',
    customer: '',
    status: 'pending' as Order['status']
  });

  const filteredOrders = orders.filter(order =>
    order.orderCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.unit.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentOrders = filteredOrders.slice(startIndex, endIndex);

  const getStatusBadge = (status: Order['status']) => {
    const statusConfig = {
      pending: { label: 'Chờ xác nhận', color: 'bg-yellow-100 text-yellow-800' },
      confirmed: { label: 'Đã xác nhận', color: 'bg-green-100 text-green-800' },
      shipped: { label: 'Đang giao hàng', color: 'bg-blue-100 text-blue-800' },
      delivered: { label: 'Đã nhận hàng', color: 'bg-green-100 text-green-800' }
      // processing: { label: 'Đang xử lý', color: 'bg-blue-100 text-blue-800' },
      // cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-800' }
    };

    const config = statusConfig[status];
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const handleViewDetail = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailDialogOpen(true);
  };

  const handleConfirmDelivery = (order: Order) => {
    setSelectedOrder(order);
    setIsConfirmDialogOpen(true);
  };

  const confirmDelivery = () => {
    if (selectedOrder) {
      setOrders(prev => prev.map(order => 
        order.id === selectedOrder.id 
          ? { ...order, status: 'shipped' as Order['status'] }
          : order
      ));
    }
    setIsConfirmDialogOpen(false);
  };

  const handleOpenDialog = (order?: Order) => {
    if (order) {
      setEditingOrder(order);
      setFormData({
        orderCode: order.orderCode,
        productCode: order.productCode,
        productName: order.productName,
        quantity: order.quantity,
        unit: order.unit,
        customer: order.customer,
        status: order.status
      });
    } else {
      setEditingOrder(null);
      setFormData({
        orderCode: '',
        productCode: '',
        productName: '',
        quantity: 0,
        unit: '',
        customer: '',
        status: 'pending'
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (editingOrder) {
      // Update existing order
      setOrders(prev => prev.map(order => 
        order.id === editingOrder.id 
          ? { ...order, ...formData }
          : order
      ));
    } else {
      // Add new order
      const newOrder: Order = {
        id: Date.now().toString(),
        ...formData
      };
      setOrders(prev => [...prev, newOrder]);
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    setOrders(prev => prev.filter(order => order.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <ShoppingCart className="w-6 h-6 mr-2" />
            Quản lý đơn hàng
          </h1>
          <p className="text-green-600">Quản lý danh sách đơn hàng và theo dõi trạng thái giao hàng</p>
        </div>
        {/* <Button 
          className="bg-green-600 hover:bg-green-700"
          onClick={() => handleOpenDialog()}
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm đơn hàng
        </Button> */}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng đơn hàng
            </CardTitle>
            <ShoppingCart className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{orders.length}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Chờ xác nhận
            </CardTitle>
            <FileText className="w-4 h-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {orders.filter(o => o.status === 'pending').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đã xác nhận
            </CardTitle>
            <Package className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {orders.filter(o => o.status === 'confirmed').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đang giao hàng
            </CardTitle>
            <ShoppingCart className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {orders.filter(o => o.status === 'shipped').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đã nhận hàng
            </CardTitle>
            <Users className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {orders.filter(o => o.status === 'delivered').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách đơn hàng</CardTitle>
          <CardDescription>
            Quản lý và theo dõi thông tin đơn hàng và trạng thái giao hàng
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm theo mã đơn hàng, sản phẩm, khách hàng..."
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
                <TableHead>
                  <div className="flex items-center">
                    <Hash className="w-4 h-4 mr-1" />
                    Mã đơn hàng
                  </div>
                </TableHead>
                <TableHead>Mã sản phẩm</TableHead>
                <TableHead>Tên sản phẩm</TableHead>
                <TableHead>Số lượng</TableHead>
                <TableHead>Đơn vị</TableHead>
                <TableHead>
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-1" />
                    Khách hàng
                  </div>
                </TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium text-green-700">
                    {order.orderCode}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{order.productCode}</TableCell>
                  <TableCell className="font-medium">{order.productName}</TableCell>
                  <TableCell className="text-center font-semibold">{order.quantity}</TableCell>
                  <TableCell>{order.unit}</TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell>{getStatusBadge(order.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetail(order)}
                        className="border-green-200 text-green-700 hover:bg-green-50"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {/* <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDialog(order)}
                        className="border-blue-200 text-blue-700 hover:bg-blue-50"
                      >
                        <Edit className="w-4 h-4" />
                      </Button> */}
                      {/* <AlertDialog>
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
                              Bạn có chắc chắn muốn xóa đơn hàng "{order.orderCode}" không? 
                              Hành động này không thể hoàn tác.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Hủy</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(order.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Xóa
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog> */}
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
                Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredOrders.length)} trong tổng số {filteredOrders.length} đơn hàng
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
              {editingOrder ? 'Sửa thông tin đơn hàng' : 'Thêm đơn hàng mới'}
            </DialogTitle>
            <DialogDescription>
              {editingOrder ? 'Cập nhật thông tin đơn hàng' : 'Nhập thông tin đơn hàng mới'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="orderCode" className="text-right">
                Mã đơn hàng
              </Label>
              <Input
                id="orderCode"
                value={formData.orderCode}
                onChange={(e) => setFormData(prev => ({ ...prev, orderCode: e.target.value }))}
                className="col-span-3"
                placeholder="DH001"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="productCode" className="text-right">
                Mã sản phẩm
              </Label>
              <Input
                id="productCode"
                value={formData.productCode}
                onChange={(e) => setFormData(prev => ({ ...prev, productCode: e.target.value }))}
                className="col-span-3"
                placeholder="SP001"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="productName" className="text-right">
                Tên sản phẩm
              </Label>
              <Input
                id="productName"
                value={formData.productName}
                onChange={(e) => setFormData(prev => ({ ...prev, productName: e.target.value }))}
                className="col-span-3"
                placeholder="Tên sản phẩm..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="quantity" className="text-right">
                Số lượng
              </Label>
              <Input
                id="quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                className="col-span-3"
                placeholder="0"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="unit" className="text-right">
                Đơn vị
              </Label>
              <Input
                id="unit"
                value={formData.unit}
                onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                className="col-span-3"
                placeholder="Kg, Bao, Cái..."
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
              <Label htmlFor="status" className="text-right">
                Trạng thái
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value: Order['status']) => 
                  setFormData(prev => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Chờ xác nhận</SelectItem>
                  <SelectItem value="confirmed">Đã xác nhận</SelectItem>
                  <SelectItem value="shipped">Đang giao hàng</SelectItem>
                  <SelectItem value="delivered">Đã nhận hàng</SelectItem>
                  {/* <SelectItem value="processing">Đang xử lý</SelectItem> */}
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
              {editingOrder ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Order Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-bold text-green-800">
                  Chi tiết đơn hàng - {selectedOrder?.orderCode}
                </DialogTitle>
                <DialogDescription>
                  Thông tin chi tiết đơn hàng và trạng thái giao hàng
                </DialogDescription>
              </div>
              <div className="text-right">
                <Badge className={selectedOrder?.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                  Trạng thái - {selectedOrder?.status === 'confirmed' ? 'Đã xác nhận' : 'Chờ xác nhận'}
                </Badge>
              </div>
            </div>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Panel - Order Information */}
              <div className="lg:col-span-2 space-y-6">
                {/* Thông tin đơn hàng */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Thông tin đơn hàng</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Mã đơn hàng:</span>
                        <span className="text-gray-900 font-mono">{selectedOrder.orderCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Mã sản phẩm:</span>
                        <span className="text-gray-900 font-mono">{selectedOrder.productCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Tên sản phẩm:</span>
                        <span className="text-gray-900">{selectedOrder.productName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Số lượng:</span>
                        <span className="text-gray-900 font-semibold">{selectedOrder.quantity} {selectedOrder.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Đơn giá:</span>
                        <span className="text-gray-900 font-mono">{selectedOrder.unitPrice?.toLocaleString('vi-VN') || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Tồn kho tại trạm:</span>
                        <span className="text-gray-900">{selectedOrder.stockAtStation || 'Chưa cập nhật'} {selectedOrder.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Tồn kho tổng:</span>
                        <span className="text-gray-900">{selectedOrder.totalStock || 'Chưa cập nhật'} {selectedOrder.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Thành tiền:</span>
                        <span className="text-gray-900 font-mono font-semibold">{selectedOrder.totalAmount?.toLocaleString('vi-VN') || 'Chưa cập nhật'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Thông tin nhận hàng */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Thông tin nhận hàng</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Khách hàng:</span>
                      <span className="text-gray-900">{selectedOrder.customer}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Số điện thoại:</span>
                      <span className="text-gray-900">{selectedOrder.phoneNumber || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Địa chỉ nhận hàng:</span>
                      <span className="text-gray-900 text-right max-w-xs">{selectedOrder.deliveryAddress || 'Chưa cập nhật'}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Nút xác nhận giao hàng */}
                {selectedOrder.status === 'confirmed' && (
                  <div className="flex justify-center">
                    <Button 
                      onClick={() => handleConfirmDelivery(selectedOrder)}
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-2"
                    >
                      Xác nhận giao hàng
                    </Button>
                  </div>
                )}
              </div>

              {/* Right Panel - Status Timeline */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Trạng thái</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative">
                      {/* Timeline line */}
                      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300"></div>
                      
                      {/* Timeline items */}
                      <div className="space-y-6">
                        <div className="relative flex items-start">
                          <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center relative z-10">
                            <Calendar className="w-4 h-4 text-yellow-600" />
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-900">Chờ xác nhận</p>
                            <p className="text-xs text-gray-500">{selectedOrder.orderDate || 'Chưa cập nhật'}</p>
                          </div>
                        </div>
                        
                        <div className="relative flex items-start">
                          <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center relative z-10">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-900">Đã xác nhận</p>
                            <p className="text-xs text-gray-500">{selectedOrder.confirmDate || 'Chưa cập nhật'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsDetailDialogOpen(false)}
            >
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Delivery Dialog */}
      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận giao hàng</DialogTitle>
            <DialogDescription>
              Xác nhận đang giao hàng?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsConfirmDialogOpen(false)}
            >
              Đóng
            </Button>
            <Button 
              type="button" 
              onClick={confirmDelivery}
              className="bg-green-600 hover:bg-green-700"
            >
              Xác nhận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}