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
  ArrowDownToLine,
  Package,
  Clock,
  CheckCircle,
  User
} from 'lucide-react';

interface ImportRecord {
  id: string;
  importCode: string;
  importTime: string;
  productTypes: number;
  totalQuantity: number;
  status: 'pending' | 'completed';
  performer: string;
}

// Mock data
const mockImports: ImportRecord[] = [
  {
    id: '1',
    importCode: 'IBXXX08102025',
    importTime: '07/10/2025 09:00',
    productTypes: 4,
    totalQuantity: 98,
    status: 'pending',
    performer: ''
  },
  {
    id: '2',
    importCode: 'IBXXX08102025',
    importTime: '07/10/2025 09:00',
    productTypes: 12,
    totalQuantity: 250,
    status: 'completed',
    performer: 'Ng Van A'
  },
  {
    id: '3',
    importCode: 'IBXXX07102025',
    importTime: '06/10/2025 14:30',
    productTypes: 8,
    totalQuantity: 150,
    status: 'completed',
    performer: 'Le Thi B'
  },
  {
    id: '4',
    importCode: 'IBXXX06102025',
    importTime: '05/10/2025 11:15',
    productTypes: 6,
    totalQuantity: 200,
    status: 'pending',
    performer: ''
  },
  {
    id: '5',
    importCode: 'IBXXX05102025',
    importTime: '04/10/2025 16:45',
    productTypes: 10,
    totalQuantity: 300,
    status: 'completed',
    performer: 'Tran Van C'
  },
  {
    id: '6',
    importCode: 'IBXXX04102025',
    importTime: '03/10/2025 08:20',
    productTypes: 5,
    totalQuantity: 120,
    status: 'completed',
    performer: 'Pham Thi D'
  },
  {
    id: '7',
    importCode: 'IBXXX03102025',
    importTime: '02/10/2025 13:10',
    productTypes: 7,
    totalQuantity: 180,
    status: 'pending',
    performer: ''
  },
  {
    id: '8',
    importCode: 'IBXXX02102025',
    importTime: '01/10/2025 10:30',
    productTypes: 9,
    totalQuantity: 220,
    status: 'completed',
    performer: 'Hoang Van E'
  }
];

const ITEMS_PER_PAGE = 5;

export default function InventoryImport() {
  const [imports, setImports] = useState<ImportRecord[]>(mockImports);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredImports = imports.filter(importRecord =>
    importRecord.importCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    importRecord.performer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    importRecord.importTime.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredImports.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentImports = filteredImports.slice(startIndex, endIndex);

  const getStatusBadge = (status: ImportRecord['status']) => {
    const statusConfig = {
      pending: { label: 'Chờ nhập kho', color: 'bg-yellow-100 text-yellow-800' },
      completed: { label: 'Đã nhập kho', color: 'bg-green-100 text-green-800' }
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
            <ArrowDownToLine className="w-6 h-6 mr-2" />
            Nhập kho
          </h1>
          <p className="text-green-600">Quản lý và theo dõi quá trình nhập kho sản phẩm</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng phiếu nhập
            </CardTitle>
            <Package className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{imports.length}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Chờ nhập kho
            </CardTitle>
            <Clock className="w-4 h-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {imports.filter(item => item.status === 'pending').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đã nhập kho
            </CardTitle>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {imports.filter(item => item.status === 'completed').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng số lượng
            </CardTitle>
            <Package className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {imports.reduce((sum, item) => sum + item.totalQuantity, 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Import Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách nhập kho</CardTitle>
          <CardDescription>
            Quản lý và theo dõi các phiếu nhập kho sản phẩm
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
                <TableHead>Mã nhập kho</TableHead>
                <TableHead>Thời gian nhập kho</TableHead>
                <TableHead>Số loại sản phẩm</TableHead>
                <TableHead>Tổng số lượng</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Người thực hiện</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentImports.map((importRecord) => (
                <TableRow key={importRecord.id}>
                  <TableCell className="font-medium text-green-700 font-mono">
                    {importRecord.importCode}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{importRecord.importTime}</TableCell>
                  <TableCell className="text-center font-semibold">{importRecord.productTypes}</TableCell>
                  <TableCell className="text-center font-semibold">{importRecord.totalQuantity.toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(importRecord.status)}</TableCell>
                  <TableCell>
                    {importRecord.performer ? (
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-1 text-gray-500" />
                        <span>{importRecord.performer}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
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
                Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredImports.length)} trong tổng số {filteredImports.length} phiếu nhập
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
