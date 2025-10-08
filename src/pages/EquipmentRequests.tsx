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
  Wrench,
  Clock,
  CheckCircle,
  User,
  Calendar,
  Phone,
  MapPin,
  DollarSign
} from 'lucide-react';

interface EquipmentRequest {
  id: string;
  requestCode: string;
  machineName: string;
  customerName: string;
  phoneNumber: string;
  demand: string;
}

// Mock data
const mockRequests: EquipmentRequest[] = [
  {
    id: '1',
    requestCode: 'YC01',
    machineName: 'Máy kéo John Deeree Pune 3036E - 36 mã lực',
    customerName: 'Nguyễn Văn A',
    phoneNumber: '0919029323',
    demand: 'Cày xới đất trồng mía'
  },
  {
    id: '2',
    requestCode: 'YC02',
    machineName: 'Máy kéo John Deeree Pune 3036E - 36 mã lực',
    customerName: 'Nguyễn Văn B',
    phoneNumber: '0919264823',
    demand: 'San phẳng đất'
  },
  {
    id: '3',
    requestCode: 'YC03',
    machineName: 'Máy gặt lúa Kubota DC70',
    customerName: 'Trần Thị C',
    phoneNumber: '0919456789',
    demand: 'Thu hoạch lúa'
  },
  {
    id: '4',
    requestCode: 'YC04',
    machineName: 'Máy cày đĩa 3 chảo',
    customerName: 'Lê Văn D',
    phoneNumber: '0919123456',
    demand: 'Cày xới đất trồng rau'
  },
  {
    id: '5',
    requestCode: 'YC05',
    machineName: 'Máy phun thuốc tự động',
    customerName: 'Phạm Thị E',
    phoneNumber: '0919789012',
    demand: 'Phun thuốc bảo vệ thực vật'
  },
  {
    id: '6',
    requestCode: 'YC06',
    machineName: 'Hệ thống tưới nhỏ giọt',
    customerName: 'Hoàng Văn F',
    phoneNumber: '0919345678',
    demand: 'Tưới nước cho cây trồng'
  },
  {
    id: '7',
    requestCode: 'YC07',
    machineName: 'Máy bơm nước công suất lớn',
    customerName: 'Vũ Thị G',
    phoneNumber: '0919567890',
    demand: 'Bơm nước tưới tiêu'
  },
  {
    id: '8',
    requestCode: 'YC08',
    machineName: 'Máy xới đất mini',
    customerName: 'Đặng Văn H',
    phoneNumber: '0919234567',
    demand: 'Xới đất làm vườn'
  }
];

const ITEMS_PER_PAGE = 5;

export default function EquipmentRequests() {
  const [requests, setRequests] = useState<EquipmentRequest[]>(mockRequests);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredRequests = requests.filter(request =>
    request.requestCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.machineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.phoneNumber.includes(searchTerm) ||
    request.demand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredRequests.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentRequests = filteredRequests.slice(startIndex, endIndex);


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <Wrench className="w-6 h-6 mr-2" />
            Yêu cầu mua mmtb nông nghiệp
          </h1>
          <p className="text-green-600">Quản lý và xử lý các yêu cầu mua máy móc thiết bị nông nghiệp từ khách hàng</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Tổng yêu cầu
            </CardTitle>
            <Wrench className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{requests.length}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đang xử lý
            </CardTitle>
            <Clock className="w-4 h-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">3</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Đã duyệt
            </CardTitle>
            <CheckCircle className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">2</div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Hoàn thành
            </CardTitle>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">3</div>
          </CardContent>
        </Card>
      </div>

      {/* Requests Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách yêu cầu mua mmtb nông nghiệp</CardTitle>
          <CardDescription>
            Quản lý và theo dõi các yêu cầu mua máy móc thiết bị nông nghiệp từ khách hàng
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
                <TableHead>Mã yêu cầu</TableHead>
                <TableHead>Tên máy</TableHead>
                <TableHead>Khách Hàng</TableHead>
                <TableHead>Số điện thoại</TableHead>
                <TableHead>Nhu cầu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium font-mono">
                    {request.requestCode}
                  </TableCell>
                  <TableCell className="font-medium">{request.machineName}</TableCell>
                  <TableCell>{request.customerName}</TableCell>
                  <TableCell className="font-mono">{request.phoneNumber}</TableCell>
                  <TableCell>{request.demand}</TableCell>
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
    </div>
  );
}
