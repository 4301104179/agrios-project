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
  ArrowUpFromLine,
  Package,
  Clock,
  CheckCircle,
  User,
  Truck
} from 'lucide-react';

interface ExportRecord {
  id: string;
  exportCode: string;
  exportTime: string;
  exportPurpose: string;
  productTypes: number;
  totalQuantity: number;
  status: 'pending' | 'completed';
  performer: string;
}

// Mock data
const mockExports: ExportRecord[] = [
  {
    id: '1',
    exportCode: 'OBXXX08102025',
    exportTime: '07/10/2025 09:00',
    exportPurpose: 'Xuất hàng cho trạm',
    productTypes: 4,
    totalQuantity: 120,
    status: 'pending',
    performer: 'Ng Van A'
  },
  {
    id: '2',
    exportCode: 'OBXXX08102025',
    exportTime: '07/10/2025 09:00',
    exportPurpose: 'Bán hàng',
    productTypes: 16,
    totalQuantity: 250,
    status: 'completed',
    performer: 'Ng Van A'
  },
  {
    id: '3',
    exportCode: 'OBXXX07102025',
    exportTime: '06/10/2025 14:30',
    exportPurpose: 'Xuất hàng cho trạm',
    productTypes: 8,
    totalQuantity: 150,
    status: 'completed',
    performer: 'Le Thi B'
  },
  {
    id: '4',
    exportCode: 'OBXXX06102025',
    exportTime: '05/10/2025 11:15',
    exportPurpose: 'Bán hàng',
    productTypes: 6,
    totalQuantity: 200,
    status: 'pending',
    performer: 'Tran Van C'
  },
  {
    id: '5',
    exportCode: 'OBXXX05102025',
    exportTime: '04/10/2025 16:45',
    exportPurpose: 'Xuất hàng cho trạm',
    productTypes: 10,
    totalQuantity: 300,
    status: 'completed',
    performer: 'Pham Thi D'
  },
  {
    id: '6',
    exportCode: 'OBXXX04102025',
    exportTime: '03/10/2025 08:20',
    exportPurpose: 'Bán hàng',
    productTypes: 5,
    totalQuantity: 120,
    status: 'completed',
    performer: 'Hoang Van E'
  },
  {
    id: '7',
    exportCode: 'OBXXX03102025',
    exportTime: '02/10/2025 13:10',
    exportPurpose: 'Xuất hàng cho trạm',
    productTypes: 7,
    totalQuantity: 180,
    status: 'pending',
    performer: 'Nguyen Van F'
  },
  {
    id: '8',
    exportCode: 'OBXXX02102025',
    exportTime: '01/10/2025 10:30',
    exportPurpose: 'Bán hàng',
    productTypes: 9,
    totalQuantity: 220,
    status: 'completed',
    performer: 'Vu Thi G'
  }
];

const ITEMS_PER_PAGE = 5;

export default function InventoryExport() {
  const [exports, setExports] = useState<ExportRecord[]>(mockExports);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredExports = exports.filter(exportRecord =>
    exportRecord.exportCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exportRecord.performer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exportRecord.exportTime.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exportRecord.exportPurpose.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredExports.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentExports = filteredExports.slice(startIndex, endIndex);

  const getStatusBadge = (status: ExportRecord['status']) => {
    const statusConfig = {
      pending: { label: 'Chờ xuất hàng', color: 'bg-yellow-100 text-yellow-800' },
      completed: { label: 'Đã xuất hàng', color: 'bg-green-100 text-green-800' }
    };

    const config = statusConfig[status];
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <ArrowUpFromLine className="w-6 h-6 mr-2" />
            Xuất kho
          </h1>
          <p className="text-green-600">Quản lý và theo dõi quá trình xuất kho sản phẩm</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng phiếu xuất
            </CardTitle>
            <Package className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{exports.length}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Chờ xuất hàng
            </CardTitle>
            <Clock className="w-4 h-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {exports.filter(item => item.status === 'pending').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đã xuất hàng
            </CardTitle>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {exports.filter(item => item.status === 'completed').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng số lượng
            </CardTitle>
            <Truck className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {exports.reduce((sum, item) => sum + item.totalQuantity, 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách xuất kho</CardTitle>
          <CardDescription>
            Quản lý và theo dõi các phiếu xuất kho sản phẩm
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm"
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
                <TableHead>Mã xuất kho</TableHead>
                <TableHead>Thời gian xuất kho</TableHead>
                <TableHead>Mục đích xuất</TableHead>
                <TableHead>Số loại sản phẩm</TableHead>
                <TableHead>Tổng số lượng</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Người thực hiện</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentExports.map((exportRecord) => (
                <TableRow key={exportRecord.id}>
                  <TableCell className="font-medium text-green-700 font-mono">
                    {exportRecord.exportCode}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{exportRecord.exportTime}</TableCell>
                  <TableCell>{exportRecord.exportPurpose}</TableCell>
                  <TableCell className="text-center font-semibold">{exportRecord.productTypes}</TableCell>
                  <TableCell className="text-center font-semibold">{exportRecord.totalQuantity.toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(exportRecord.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-1 text-gray-500" />
                      <span>{exportRecord.performer}</span>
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
                Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredExports.length)} trong tổng số {filteredExports.length} phiếu xuất
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
