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
  Search,
  Warehouse,
  Package,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

interface InventoryItem {
  id: string;
  productCode: string;
  productName: string;
  productType: string;
  totalStock: number;
  stockAtStation: number;
  unit: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

// Mock data
const mockInventory: InventoryItem[] = [
  {
    id: '1',
    productCode: 'SKU-121',
    productName: 'Phân hữu cơ MIXA',
    productType: 'Phân bón',
    totalStock: 2000,
    stockAtStation: 100,
    unit: 'Kg',
    status: 'in_stock'
  },
  {
    id: '2',
    productCode: 'SKU-122',
    productName: 'Phân hữu cơ Vi Sinh',
    productType: 'Phân bón',
    totalStock: 3000,
    stockAtStation: 0,
    unit: 'Kg',
    status: 'out_of_stock'
  },
  {
    id: '3',
    productCode: 'SKU-123',
    productName: 'Hạt giống lúa ST25',
    productType: 'Hạt giống',
    totalStock: 500,
    stockAtStation: 50,
    unit: 'Kg',
    status: 'low_stock'
  },
  {
    id: '4',
    productCode: 'SKU-124',
    productName: 'Thuốc trừ sâu sinh học',
    productType: 'Thuốc bảo vệ thực vật',
    totalStock: 1500,
    stockAtStation: 200,
    unit: 'Lít',
    status: 'in_stock'
  },
  {
    id: '5',
    productCode: 'SKU-125',
    productName: 'Máy phun thuốc trừ sâu',
    productType: 'Máy móc',
    totalStock: 25,
    stockAtStation: 5,
    unit: 'Cái',
    status: 'low_stock'
  },
  {
    id: '6',
    productCode: 'SKU-126',
    productName: 'Hệ thống tưới nhỏ giọt',
    productType: 'Thiết bị tưới',
    totalStock: 100,
    stockAtStation: 20,
    unit: 'Bộ',
    status: 'in_stock'
  },
  {
    id: '7',
    productCode: 'SKU-127',
    productName: 'Phân vi sinh vật',
    productType: 'Phân bón',
    totalStock: 800,
    stockAtStation: 0,
    unit: 'Bao',
    status: 'out_of_stock'
  },
  {
    id: '8',
    productCode: 'SKU-128',
    productName: 'Máy cắt cỏ cầm tay',
    productType: 'Máy móc',
    totalStock: 45,
    stockAtStation: 10,
    unit: 'Cái',
    status: 'in_stock'
  }
];

const ITEMS_PER_PAGE = 5;

export default function InventoryStock() {
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventory);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredInventory = inventory.filter(item =>
    item.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.productType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredInventory.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentItems = filteredInventory.slice(startIndex, endIndex);

  const getStatusBadge = (status: InventoryItem['status']) => {
    const statusConfig = {
      in_stock: { label: 'Còn hàng', color: 'bg-green-100 text-green-800' },
      low_stock: { label: 'Sắp hết', color: 'bg-yellow-100 text-yellow-800' },
      out_of_stock: { label: 'Hết hàng', color: 'bg-red-100 text-red-800' }
    };

    const config = statusConfig[status];
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const getStatusFromStock = (stockAtStation: number, totalStock: number): InventoryItem['status'] => {
    if (stockAtStation === 0) return 'out_of_stock';
    if (stockAtStation < totalStock * 0.1) return 'low_stock';
    return 'in_stock';
  };

  // Update status based on stock levels
  const updatedInventory = inventory.map(item => ({
    ...item,
    status: getStatusFromStock(item.stockAtStation, item.totalStock)
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <Warehouse className="w-6 h-6 mr-2" />
            Tồn kho
          </h1>
          <p className="text-green-600">Quản lý và theo dõi tồn kho sản phẩm</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng sản phẩm
            </CardTitle>
            <Package className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{inventory.length}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Còn hàng
            </CardTitle>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {updatedInventory.filter(item => item.status === 'in_stock').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Sắp hết
            </CardTitle>
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {updatedInventory.filter(item => item.status === 'low_stock').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Hết hàng
            </CardTitle>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {updatedInventory.filter(item => item.status === 'out_of_stock').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách tồn kho</CardTitle>
          <CardDescription>
            Quản lý và theo dõi tồn kho sản phẩm tại các trạm
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm theo mã sản phẩm, tên sản phẩm, loại sản phẩm..."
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
                <TableHead>Mã sản phẩm</TableHead>
                <TableHead>Tên sản phẩm</TableHead>
                <TableHead>Loại sản phẩm</TableHead>
                <TableHead>Tồn kho tổng</TableHead>
                <TableHead>Tồn kho tại trạm</TableHead>
                <TableHead>Đơn vị</TableHead>
                <TableHead>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-green-700 font-mono">
                    {item.productCode}
                  </TableCell>
                  <TableCell className="font-medium">{item.productName}</TableCell>
                  <TableCell>{item.productType}</TableCell>
                  <TableCell className="text-center font-semibold">{item.totalStock.toLocaleString()}</TableCell>
                  <TableCell className="text-center font-semibold">{item.stockAtStation.toLocaleString()}</TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell>{getStatusBadge(item.status)}</TableCell>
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
                Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredInventory.length)} trong tổng số {filteredInventory.length} sản phẩm
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
