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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Search,
  Users,
  TrendingUp,
  MapPin,
  Phone,
  CreditCard,
  Edit,
  Trash2,
  DollarSign,
  Eye,
  Calendar,
  Building,
  FileText
} from 'lucide-react';

interface InvestmentCustomer {
  id: string;
  customerCode: string;
  fullName: string;
  phoneNumber: string;
  idNumber: string;
  investmentArea: string;
  agriculturalOfficer: string;
  status: 'active' | 'inactive'; // 'pending' | 'completed' | 'cancelled' - temporarily commented
  // Thông tin chi tiết
  address?: string;
  customerType?: 'individual' | 'organization';
  idIssueDate?: string;
  idIssuePlace?: string;
  idStatus?: 'verified' | 'pending' | 'rejected';
  cultivationArea?: string;
  cultivationSize?: string;
  cropTypes?: string[];
  cooperationChannel?: string;
  // Thông tin nông nghiệp chi tiết
  serviceStation?: string;
  careStaff?: string;
  stationManager?: string;
  landParcels?: {
    landCode: string;
    address: string;
    area: string;
    currentCrop: string;
    coordinates?: string;
  }[];
  serviceUsageHistory?: {
    time: string;
    serviceType: string;
    landPlot: string;
    serviceItem: string;
    contractor: string;
    requestId: string;
    value: string;
  }[];
  // Thông tin tài chính
  totalInvestment?: number;
  paidAmount?: number;
  remainingAmount?: number;
  customerGroup?: string;
  creditRating?: string;
  recoveryCapability?: number;
  currentDebt?: number;
  interestRate?: number;
  bankAccounts?: {
    accountNumber: string;
    bank: string;
    accountHolder: string;
  }[];
  paymentHistory?: {
    time: string;
    activity: string;
    value: string;
    investmentPackage: string;
  }[];
  // Thông tin đầu tư
  investmentType?: string;
  investmentDuration?: string;
  expectedReturn?: number;
  currentInvestments?: {
    package: string;
    totalLimit: number;
    usedAmount: number;
  }[];
  investmentLimits?: {
    limitType: string;
    limitValue: number;
    usedAmount: number;
  }[];
  limitPaymentHistory?: {
    time: string;
    serviceType: string;
    transactionCode: string;
    value: number;
  }[];
}

// Mock data
const mockCustomers: InvestmentCustomer[] = [
  {
    id: '1',
    customerCode: 'ABC-123',
    fullName: 'Ng Van A',
    phoneNumber: '0343234356',
    idNumber: '4524542423',
    investmentArea: 'Tây Ninh',
    agriculturalOfficer: 'Trần Thị Bình',
    status: 'active',
    address: 'abcxyz, phường Bàn Cờ, tỉnh Tây Ninh',
    customerType: 'individual',
    idIssueDate: '11/02/2022',
    idIssuePlace: 'TP.HCM',
    idStatus: 'verified',
    cultivationArea: 'Tây Ninh',
    cultivationSize: '2ha',
    cropTypes: ['Mía', 'Chuối'],
    cooperationChannel: 'Khác - Hợp tác xã ABC',
    serviceStation: 'TTCS-TRAM4',
    careStaff: 'anv@ttcagris.com.vn',
    stationManager: 'anv@ttcagris.com.vn',
    landParcels: [
      {
        landCode: '342423',
        address: 'xxx, xã Ninh Điền, Tây Ninh',
        area: '1.5 ha',
        currentCrop: 'Mía',
        coordinates: 'Link'
      },
      {
        landCode: '4423234',
        address: 'xxx, xã Ninh Điền, Tây Ninh',
        area: '2 ha',
        currentCrop: 'Mía',
        coordinates: 'Link'
      }
    ],
    serviceUsageHistory: [
      {
        time: '07/10/2025 09:00',
        serviceType: 'Làm đất',
        landPlot: '342423',
        serviceItem: 'Cày ngầm',
        contractor: 'Ng Van A',
        requestId: '3452342',
        value: 'xxx.xxx đ'
      },
      {
        time: '07/10/2025 09:00',
        serviceType: 'Làm đất',
        landPlot: '342423',
        serviceItem: 'Bừa',
        contractor: 'Ng Van B',
        requestId: '54354242',
        value: 'xxx.xxx đ'
      }
    ],
    totalInvestment: 500000000,
    paidAmount: 200000000,
    remainingAmount: 300000000,
    customerGroup: 'Nông hộ nhỏ',
    creditRating: 'Hạng A',
    recoveryCapability: 100,
    currentDebt: 150000000,
    interestRate: 10,
    bankAccounts: [
      {
        accountNumber: '32434242',
        bank: 'VietinBank',
        accountHolder: 'Ng Van A'
      },
      {
        accountNumber: '11220097',
        bank: 'VietcomBank',
        accountHolder: 'Ng Van A'
      }
    ],
    paymentHistory: [
      {
        time: '07/10/2025 09:00',
        activity: 'Thanh toán mía và cân trừ công nợ',
        value: '150.000.000 đ',
        investmentPackage: 'Vụ đầu tư 24-25 AgriS'
      },
      {
        time: '07/10/2025 09:00',
        activity: 'Thanh toán mía và cân trừ công nợ',
        value: '120.000.000 đ',
        investmentPackage: 'Vụ đầu tư 23-24 AgriS'
      }
    ],
    investmentType: 'Đầu tư nông nghiệp',
    investmentDuration: '5 năm',
    expectedReturn: 15,
    currentInvestments: [
      {
        package: 'Vụ đầu tư 24-25 AgriS',
        totalLimit: 500000000,
        usedAmount: 200000000
      }
    ],
    investmentLimits: [
      {
        limitType: 'Vật tư nông nghiệp',
        limitValue: 200000000,
        usedAmount: 80000000
      },
      {
        limitType: 'Dịch vụ nông nghiệp',
        limitValue: 150000000,
        usedAmount: 60000000
      },
      {
        limitType: 'Máy móc thiết bị nông nghiệp',
        limitValue: 100000000,
        usedAmount: 40000000
      },
      {
        limitType: 'Thuê đất & hạ tầng',
        limitValue: 50000000,
        usedAmount: 20000000
      }
    ],
    limitPaymentHistory: [
      {
        time: '07/10/2025 09:00',
        serviceType: 'Vật tư nông nghiệp',
        transactionCode: '123-2532-432',
        value: 80000000
      },
      {
        time: '07/10/2025 09:00',
        serviceType: 'Dịch vụ nông nghiệp',
        transactionCode: '123-2532-432',
        value: 60000000
      }
    ]
  },
  {
    id: '2',
    customerCode: 'ĐT002',
    fullName: 'Lê Thị Hương',
    phoneNumber: '0987654321',
    idNumber: '987654321098',
    investmentArea: 'Tây Nguyên',
    agriculturalOfficer: 'Phạm Văn Cường',
    status: 'inactive', // was 'pending'
    address: '123 Đường Lê Lợi, phường 1, quận 1, TP.HCM',
    customerType: 'individual',
    idIssueDate: '15/03/2021',
    idIssuePlace: 'TP.HCM',
    idStatus: 'verified',
    cultivationArea: 'Tây Nguyên',
    cultivationSize: '3.5ha',
    cropTypes: ['Cà phê', 'Hồ tiêu'],
    cooperationChannel: 'Hợp tác xã Tây Nguyên',
    serviceStation: 'TTCS-TRAM2',
    careStaff: 'lth@ttcagris.com.vn',
    stationManager: 'pvc@ttcagris.com.vn',
    landParcels: [
      {
        landCode: '789123',
        address: 'xxx, xã Ea Kao, Buôn Ma Thuột, Đắk Lắk',
        area: '2.0 ha',
        currentCrop: 'Cà phê',
        coordinates: 'Link'
      },
      {
        landCode: '789124',
        address: 'xxx, xã Ea Kao, Buôn Ma Thuột, Đắk Lắk',
        area: '1.5 ha',
        currentCrop: 'Hồ tiêu',
        coordinates: 'Link'
      }
    ],
    serviceUsageHistory: [
      {
        time: '15/09/2024 14:30',
        serviceType: 'Chăm sóc cây trồng',
        landPlot: '789123',
        serviceItem: 'Bón phân',
        contractor: 'Lê Thị Hương',
        requestId: '4567891',
        value: '2.500.000 đ'
      },
      {
        time: '10/09/2024 08:15',
        serviceType: 'Phun thuốc',
        landPlot: '789124',
        serviceItem: 'Phun thuốc trừ sâu',
        contractor: 'Phạm Văn Cường',
        requestId: '4567892',
        value: '1.800.000 đ'
      }
    ],
    totalInvestment: 750000000,
    paidAmount: 300000000,
    remainingAmount: 450000000,
    customerGroup: 'Nông hộ vừa',
    creditRating: 'Hạng B',
    recoveryCapability: 85,
    currentDebt: 200000000,
    interestRate: 12,
    bankAccounts: [
      {
        accountNumber: '987654321',
        bank: 'Agribank',
        accountHolder: 'Lê Thị Hương'
      }
    ],
    paymentHistory: [
      {
        time: '15/09/2024 14:30',
        activity: 'Thanh toán cà phê và cân trừ công nợ',
        value: '180.000.000 đ',
        investmentPackage: 'Vụ đầu tư 23-24 AgriS'
      }
    ],
    investmentType: 'Đầu tư cây công nghiệp',
    investmentDuration: '3 năm',
    expectedReturn: 18,
    currentInvestments: [
      {
        package: 'Vụ đầu tư 23-24 AgriS',
        totalLimit: 750000000,
        usedAmount: 300000000
      }
    ],
    investmentLimits: [
      {
        limitType: 'Vật tư nông nghiệp',
        limitValue: 300000000,
        usedAmount: 120000000
      },
      {
        limitType: 'Dịch vụ nông nghiệp',
        limitValue: 200000000,
        usedAmount: 80000000
      },
      {
        limitType: 'Máy móc thiết bị nông nghiệp',
        limitValue: 150000000,
        usedAmount: 60000000
      },
      {
        limitType: 'Thuê đất & hạ tầng',
        limitValue: 100000000,
        usedAmount: 40000000
      }
    ],
    limitPaymentHistory: [
      {
        time: '15/09/2024 14:30',
        serviceType: 'Vật tư nông nghiệp',
        transactionCode: '456-7891-234',
        value: 120000000
      }
    ]
  },
  {
    id: '3',
    customerCode: 'ĐT003',
    fullName: 'Trần Minh Hải',
    phoneNumber: '0901234567',
    idNumber: '456789123456',
    investmentArea: 'Đồng bằng sông Hồng',
    agriculturalOfficer: 'Nguyễn Thị Mai',
    status: 'inactive', // was 'completed'
    address: '456 Thôn Đông, xã Minh Khai, huyện Văn Lâm, tỉnh Hưng Yên',
    customerType: 'individual',
    idIssueDate: '22/08/2020',
    idIssuePlace: 'Hưng Yên',
    idStatus: 'verified',
    cultivationArea: 'Đồng bằng sông Hồng',
    cultivationSize: '5ha',
    cropTypes: ['Lúa', 'Rau màu'],
    cooperationChannel: 'Hợp tác xã Minh Khai',
    serviceStation: 'TTCS-TRAM1',
    careStaff: 'tmh@ttcagris.com.vn',
    stationManager: 'ntm@ttcagris.com.vn',
    landParcels: [
      {
        landCode: '456789',
        address: 'xxx, xã Minh Khai, huyện Văn Lâm, Hưng Yên',
        area: '3.0 ha',
        currentCrop: 'Lúa',
        coordinates: 'Link'
      },
      {
        landCode: '456790',
        address: 'xxx, xã Minh Khai, huyện Văn Lâm, Hưng Yên',
        area: '2.0 ha',
        currentCrop: 'Rau màu',
        coordinates: 'Link'
      }
    ],
    totalInvestment: 1200000000,
    paidAmount: 1200000000,
    remainingAmount: 0,
    customerGroup: 'Nông hộ lớn',
    creditRating: 'Hạng A+',
    recoveryCapability: 100,
    currentDebt: 0,
    interestRate: 8,
    bankAccounts: [
      {
        accountNumber: '456789123',
        bank: 'BIDV',
        accountHolder: 'Trần Minh Hải'
      },
      {
        accountNumber: '789123456',
        bank: 'Vietcombank',
        accountHolder: 'Trần Minh Hải'
      }
    ],
    paymentHistory: [
      {
        time: '30/12/2023 10:15',
        activity: 'Thanh toán lúa và hoàn tất dự án',
        value: '200.000.000 đ',
        investmentPackage: 'Vụ đầu tư 22-23 AgriS'
      },
      {
        time: '15/06/2023 16:45',
        activity: 'Thanh toán rau màu',
        value: '150.000.000 đ',
        investmentPackage: 'Vụ đầu tư 22-23 AgriS'
      }
    ],
    investmentType: 'Đầu tư cây lương thực',
    investmentDuration: '2 năm',
    expectedReturn: 20,
    currentInvestments: [
      {
        package: 'Vụ đầu tư 22-23 AgriS',
        totalLimit: 1200000000,
        usedAmount: 1200000000
      }
    ],
    investmentLimits: [
      {
        limitType: 'Vật tư nông nghiệp',
        limitValue: 500000000,
        usedAmount: 500000000
      },
      {
        limitType: 'Dịch vụ nông nghiệp',
        limitValue: 300000000,
        usedAmount: 300000000
      },
      {
        limitType: 'Máy móc thiết bị nông nghiệp',
        limitValue: 250000000,
        usedAmount: 250000000
      },
      {
        limitType: 'Thuê đất & hạ tầng',
        limitValue: 150000000,
        usedAmount: 150000000
      }
    ],
    limitPaymentHistory: [
      {
        time: '30/12/2023 10:15',
        serviceType: 'Vật tư nông nghiệp',
        transactionCode: '789-1234-567',
        value: 200000000
      },
      {
        time: '15/06/2023 16:45',
        serviceType: 'Dịch vụ nông nghiệp',
        transactionCode: '789-1234-568',
        value: 150000000
      }
    ]
  },
  {
    id: '4',
    customerCode: 'ĐT004',
    fullName: 'Phạm Thị Lan',
    phoneNumber: '0976543210',
    idNumber: '789123456789',
    investmentArea: 'Miền Trung',
    agriculturalOfficer: 'Lê Văn Hùng',
    status: 'active',
    address: '789 Đường Hùng Vương, phường Phú Hội, thành phố Huế, tỉnh Thừa Thiên Huế',
    customerType: 'individual',
    idIssueDate: '10/05/2019',
    idIssuePlace: 'Thừa Thiên Huế',
    idStatus: 'verified',
    cultivationArea: 'Miền Trung',
    cultivationSize: '2.8ha',
    cropTypes: ['Mía', 'Sắn'],
    cooperationChannel: 'Hợp tác xã Phú Hội',
    serviceStation: 'TTCS-TRAM3',
    careStaff: 'ptl@ttcagris.com.vn',
    stationManager: 'lvh@ttcagris.com.vn',
    landParcels: [
      {
        landCode: '321654',
        address: 'xxx, phường Phú Hội, thành phố Huế, Thừa Thiên Huế',
        area: '1.8 ha',
        currentCrop: 'Mía',
        coordinates: 'Link'
      },
      {
        landCode: '321655',
        address: 'xxx, phường Phú Hội, thành phố Huế, Thừa Thiên Huế',
        area: '1.0 ha',
        currentCrop: 'Sắn',
        coordinates: 'Link'
      }
    ],
    totalInvestment: 600000000,
    paidAmount: 250000000,
    remainingAmount: 350000000,
    customerGroup: 'Nông hộ nhỏ',
    creditRating: 'Hạng B+',
    recoveryCapability: 90,
    currentDebt: 100000000,
    interestRate: 11,
    bankAccounts: [
      {
        accountNumber: '789123456',
        bank: 'VietinBank',
        accountHolder: 'Phạm Thị Lan'
      }
    ],
    paymentHistory: [
      {
        time: '20/11/2024 11:20',
        activity: 'Thanh toán mía và cân trừ công nợ',
        value: '120.000.000 đ',
        investmentPackage: 'Vụ đầu tư 24-25 AgriS'
      }
    ],
    investmentType: 'Đầu tư cây công nghiệp',
    investmentDuration: '4 năm',
    expectedReturn: 16,
    currentInvestments: [
      {
        package: 'Vụ đầu tư 24-25 AgriS',
        totalLimit: 600000000,
        usedAmount: 250000000
      }
    ],
    investmentLimits: [
      {
        limitType: 'Vật tư nông nghiệp',
        limitValue: 250000000,
        usedAmount: 100000000
      },
      {
        limitType: 'Dịch vụ nông nghiệp',
        limitValue: 150000000,
        usedAmount: 60000000
      },
      {
        limitType: 'Máy móc thiết bị nông nghiệp',
        limitValue: 100000000,
        usedAmount: 40000000
      },
      {
        limitType: 'Thuê đất & hạ tầng',
        limitValue: 100000000,
        usedAmount: 50000000
      }
    ],
    limitPaymentHistory: [
      {
        time: '20/11/2024 11:20',
        serviceType: 'Vật tư nông nghiệp',
        transactionCode: '321-6549-876',
        value: 100000000
      }
    ]
  },
  {
    id: '5',
    customerCode: 'ĐT005',
    fullName: 'Hoàng Văn Đức',
    phoneNumber: '0965432109',
    idNumber: '321654987321',
    investmentArea: 'Đồng bằng sông Cửu Long',
    agriculturalOfficer: 'Trần Thị Bình',
    status: 'inactive', // was 'cancelled'
    address: '321 Ấp Bình An, xã Bình Hòa, huyện Châu Thành, tỉnh An Giang',
    customerType: 'individual',
    idIssueDate: '05/12/2018',
    idIssuePlace: 'An Giang',
    idStatus: 'verified',
    cultivationArea: 'Đồng bằng sông Cửu Long',
    cultivationSize: '4.2ha',
    cropTypes: ['Lúa', 'Tôm'],
    cooperationChannel: 'Hợp tác xã Bình Hòa',
    serviceStation: 'TTCS-TRAM5',
    careStaff: 'hvd@ttcagris.com.vn',
    stationManager: 'ttb@ttcagris.com.vn',
    landParcels: [
      {
        landCode: '987654',
        address: 'xxx, xã Bình Hòa, huyện Châu Thành, An Giang',
        area: '2.5 ha',
        currentCrop: 'Lúa',
        coordinates: 'Link'
      },
      {
        landCode: '987655',
        address: 'xxx, xã Bình Hòa, huyện Châu Thành, An Giang',
        area: '1.7 ha',
        currentCrop: 'Tôm',
        coordinates: 'Link'
      }
    ],
    totalInvestment: 800000000,
    paidAmount: 150000000,
    remainingAmount: 650000000,
    customerGroup: 'Nông hộ vừa',
    creditRating: 'Hạng C',
    recoveryCapability: 60,
    currentDebt: 300000000,
    interestRate: 15,
    bankAccounts: [
      {
        accountNumber: '321654987',
        bank: 'Sacombank',
        accountHolder: 'Hoàng Văn Đức'
      }
    ],
    paymentHistory: [
      {
        time: '10/08/2024 09:30',
        activity: 'Thanh toán lúa (một phần)',
        value: '80.000.000 đ',
        investmentPackage: 'Vụ đầu tư 23-24 AgriS'
      }
    ],
    investmentType: 'Đầu tư lúa - tôm',
    investmentDuration: '3 năm',
    expectedReturn: 12,
    currentInvestments: [
      {
        package: 'Vụ đầu tư 23-24 AgriS',
        totalLimit: 800000000,
        usedAmount: 150000000
      }
    ],
    investmentLimits: [
      {
        limitType: 'Vật tư nông nghiệp',
        limitValue: 300000000,
        usedAmount: 50000000
      },
      {
        limitType: 'Dịch vụ nông nghiệp',
        limitValue: 200000000,
        usedAmount: 30000000
      },
      {
        limitType: 'Máy móc thiết bị nông nghiệp',
        limitValue: 200000000,
        usedAmount: 40000000
      },
      {
        limitType: 'Thuê đất & hạ tầng',
        limitValue: 100000000,
        usedAmount: 30000000
      }
    ],
    limitPaymentHistory: [
      {
        time: '10/08/2024 09:30',
        serviceType: 'Vật tư nông nghiệp',
        transactionCode: '654-9873-216',
        value: 50000000
      }
    ]
  },
  {
    id: '6',
    customerCode: 'ĐT006',
    fullName: 'Vũ Thị Ngọc',
    phoneNumber: '0954321098',
    idNumber: '654987321654',
    investmentArea: 'Tây Nguyên',
    agriculturalOfficer: 'Phạm Văn Cường',
    status: 'inactive', // was 'pending'
    address: '654 Thôn 3, xã Ea Kao, thành phố Buôn Ma Thuột, tỉnh Đắk Lắk',
    customerType: 'individual',
    idIssueDate: '18/07/2022',
    idIssuePlace: 'Đắk Lắk',
    idStatus: 'pending',
    cultivationArea: 'Tây Nguyên',
    cultivationSize: '1.5ha',
    cropTypes: ['Cà phê', 'Bơ'],
    cooperationChannel: 'Hợp tác xã Ea Kao',
    serviceStation: 'TTCS-TRAM6',
    careStaff: 'vtn@ttcagris.com.vn',
    stationManager: 'pvc@ttcagris.com.vn',
    landParcels: [
      {
        landCode: '654321',
        address: 'xxx, xã Ea Kao, thành phố Buôn Ma Thuột, Đắk Lắk',
        area: '1.5 ha',
        currentCrop: 'Cà phê',
        coordinates: 'Link'
      }
    ],
    totalInvestment: 400000000,
    paidAmount: 0,
    remainingAmount: 400000000,
    customerGroup: 'Nông hộ nhỏ',
    creditRating: 'Hạng B',
    recoveryCapability: 75,
    currentDebt: 0,
    interestRate: 10,
    bankAccounts: [
      {
        accountNumber: '654987321',
        bank: 'VietinBank',
        accountHolder: 'Vũ Thị Ngọc'
      }
    ],
    paymentHistory: [],
    investmentType: 'Đầu tư cây công nghiệp',
    investmentDuration: '3 năm',
    expectedReturn: 17,
    currentInvestments: [
      {
        package: 'Vụ đầu tư 24-25 AgriS',
        totalLimit: 400000000,
        usedAmount: 0
      }
    ],
    investmentLimits: [
      {
        limitType: 'Vật tư nông nghiệp',
        limitValue: 150000000,
        usedAmount: 0
      },
      {
        limitType: 'Dịch vụ nông nghiệp',
        limitValue: 100000000,
        usedAmount: 0
      },
      {
        limitType: 'Máy móc thiết bị nông nghiệp',
        limitValue: 100000000,
        usedAmount: 0
      },
      {
        limitType: 'Thuê đất & hạ tầng',
        limitValue: 50000000,
        usedAmount: 0
      }
    ],
    limitPaymentHistory: []
  }
];

const ITEMS_PER_PAGE = 5;

export default function InvestmentCustomers() {
  const [customers, setCustomers] = useState<InvestmentCustomer[]>(mockCustomers);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<InvestmentCustomer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<InvestmentCustomer | null>(null);
  const [formData, setFormData] = useState({
    customerCode: '',
    fullName: '',
    phoneNumber: '',
    idNumber: '',
    investmentArea: '',
    agriculturalOfficer: '',
    status: 'active' as InvestmentCustomer['status']
  });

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

  const getStatusBadge = (status: InvestmentCustomer['status']) => {
    const statusConfig = {
      active: { label: 'Đang hoạt động', color: 'bg-green-100 text-green-800' },
      inactive: { label: 'Dừng hoạt động', color: 'bg-red-100 text-red-800' }
      // pending: { label: 'Chờ duyệt', color: 'bg-yellow-100 text-yellow-800' },
      // completed: { label: 'Hoàn thành', color: 'bg-blue-100 text-blue-800' },
      // cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-800' }
    };

    const config = statusConfig[status];
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const resetForm = () => {
    setFormData({
      customerCode: '',
      fullName: '',
      phoneNumber: '',
      idNumber: '',
      investmentArea: '',
      agriculturalOfficer: '',
      status: 'active'
    });
  };

  const handleAdd = () => {
    const newCustomer: InvestmentCustomer = {
      id: Date.now().toString(),
      ...formData
    };
    setCustomers([...customers, newCustomer]);
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleEdit = (customer: InvestmentCustomer) => {
    setEditingCustomer(customer);
    setFormData({
      customerCode: customer.customerCode,
      fullName: customer.fullName,
      phoneNumber: customer.phoneNumber,
      idNumber: customer.idNumber,
      investmentArea: customer.investmentArea,
      agriculturalOfficer: customer.agriculturalOfficer,
      status: customer.status
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = () => {
    if (editingCustomer) {
      setCustomers(customers.map(customer =>
        customer.id === editingCustomer.id
          ? { ...customer, ...formData }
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

  const handleViewDetail = (customer: InvestmentCustomer) => {
    setSelectedCustomer(customer);
    setIsDetailDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2" />
            Khách hàng đầu tư
          </h1>
          <p className="text-green-600">Quản lý danh sách khách hàng đầu tư và theo dõi trạng thái</p>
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
              <DialogTitle>Thêm khách hàng đầu tư mới</DialogTitle>
              <DialogDescription>
                Nhập thông tin khách hàng đầu tư mới vào hệ thống.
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
                <Label htmlFor="status" className="text-right">
                  Trạng thái
                </Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value as InvestmentCustomer['status']})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Đang hoạt động</SelectItem>
                    <SelectItem value="inactive">Dừng hoạt động</SelectItem>
                    {/* <SelectItem value="pending">Chờ duyệt</SelectItem> */}
                    {/* <SelectItem value="completed">Hoàn thành</SelectItem> */}
                    {/* <SelectItem value="cancelled">Đã hủy</SelectItem> */}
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
              Đang hoạt động
            </CardTitle>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {customers.filter(c => c.status === 'active').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              Dừng hoạt động
            </CardTitle>
            <Users className="w-4 h-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {customers.filter(c => c.status === 'inactive').length}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">
              {/* Hoàn thành */}
              Tổng dự án
            </CardTitle>
            <DollarSign className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {/* {customers.filter(c => c.status === 'completed').length} */}
              0
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customer Table */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh sách khách hàng đầu tư</CardTitle>
          <CardDescription>
            Quản lý và theo dõi thông tin khách hàng đầu tư
          </CardDescription>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-green-600" />
            <Input
              placeholder="Tìm kiếm theo tên, mã KH, SĐT, khu vực..."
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
                <TableHead>Trạng thái</TableHead>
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
                      {customer.investmentArea}
                    </div>
                  </TableCell>
                  <TableCell>{customer.agriculturalOfficer}</TableCell>
                  <TableCell>{getStatusBadge(customer.status)}</TableCell>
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
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetail(customer)}
                        className="text-green-600 hover:text-green-700"
                      >
                        <Eye className="w-4 h-4" />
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
              Cập nhật thông tin khách hàng đầu tư.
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
              <Label htmlFor="edit-status" className="text-right">
                Trạng thái
              </Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value as InvestmentCustomer['status']})}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Đang hoạt động</SelectItem>
                  <SelectItem value="inactive">Dừng hoạt động</SelectItem>
                  {/* <SelectItem value="pending">Chờ duyệt</SelectItem> */}
                  {/* <SelectItem value="completed">Hoàn thành</SelectItem> */}
                  {/* <SelectItem value="cancelled">Đã hủy</SelectItem> */}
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

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-bold text-green-800">
                  Thông tin khách hàng - {selectedCustomer?.customerCode}
                </DialogTitle>
                <DialogDescription>
                  Chi tiết thông tin khách hàng đầu tư
                </DialogDescription>
              </div>
              <div className="text-right">
                <Badge className={selectedCustomer?.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  Trạng thái: {selectedCustomer?.status === 'active' ? 'Đang hoạt động' : 'Dừng hoạt động'}
                </Badge>
              </div>
            </div>
          </DialogHeader>
          
          {selectedCustomer && (
            <Tabs defaultValue="customer-info" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="customer-info">Thông tin khách hàng</TabsTrigger>
                <TabsTrigger value="financial-info">Thông tin tài chính</TabsTrigger>
                <TabsTrigger value="investment-info">Thông tin đầu tư</TabsTrigger>
                <TabsTrigger value="agricultural-info">Thông tin nông nghiệp</TabsTrigger>
              </TabsList>
              
              <TabsContent value="customer-info" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Thông tin chung */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg text-green-800">Thông tin chung</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Họ tên:</span>
                        <span className="text-gray-900">{selectedCustomer.fullName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Số điện thoại:</span>
                        <span className="text-gray-900">{selectedCustomer.phoneNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Địa chỉ:</span>
                        <span className="text-gray-900">{selectedCustomer.address || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Loại hình:</span>
                        <span className="text-gray-900">{selectedCustomer.customerType === 'individual' ? 'Cá nhân' : 'Tổ chức'}</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Thông tin định danh cá nhân */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg text-green-800">Thông tin định danh cá nhân</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Số CCCD:</span>
                        <span className="text-gray-900">{selectedCustomer.idNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Ngày cấp:</span>
                        <span className="text-gray-900">{selectedCustomer.idIssueDate || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Nơi cấp:</span>
                        <span className="text-gray-900">{selectedCustomer.idIssuePlace || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Trạng thái định danh:</span>
                        <Badge className={selectedCustomer.idStatus === 'verified' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                          {selectedCustomer.idStatus === 'verified' ? 'Đã xác thực' : 'Chờ xác thực'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Hình ảnh */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Hình ảnh</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-600 mb-2 block">Hình ảnh CCCD</Label>
                        <div className="w-full h-32 bg-gray-200 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                          <div className="text-center">
                            <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">Hình ảnh CCCD mặt trước</p>
                          </div>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600 mb-2 block">Hình ảnh CCCD</Label>
                        <div className="w-full h-32 bg-gray-200 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                          <div className="text-center">
                            <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">Hình ảnh CCCD mặt sau</p>
                          </div>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600 mb-2 block">Hình ảnh xác thực</Label>
                        <div className="w-full h-32 bg-gray-200 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                          <div className="text-center">
                            <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">Hình ảnh xác thực</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Thông tin tiếp cận */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Thông tin tiếp cận</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Khu vực canh tác:</span>
                      <span className="text-gray-900">{selectedCustomer.cultivationArea || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Diện tích canh tác:</span>
                      <span className="text-gray-900">{selectedCustomer.cultivationSize || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Loại cây canh tác:</span>
                      <span className="text-gray-900">
                        {selectedCustomer.cropTypes && selectedCustomer.cropTypes.length > 0 
                          ? selectedCustomer.cropTypes.join(', ') 
                          : 'Chưa cập nhật'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Kênh hợp tác nông nghiệp:</span>
                      <span className="text-gray-900">{selectedCustomer.cooperationChannel || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-4">
                      <input 
                        type="checkbox" 
                        id="customerSkipped" 
                        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                        checked={false}
                        readOnly
                        disabled
                      />
                      <Label htmlFor="customerSkipped" className="text-sm font-medium text-gray-600">
                        Khách hàng bỏ qua
                      </Label>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="financial-info" className="space-y-6">
                {/* Thông tin chung */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Thông tin chung</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Nhóm khách hàng:</span>
                        <span className="text-gray-900">{selectedCustomer.customerGroup || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Đánh giá tín nhiệm:</span>
                        <span className="text-gray-900">{selectedCustomer.creditRating || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Khả năng thu hồi:</span>
                        <span className="text-gray-900">{selectedCustomer.recoveryCapability ? selectedCustomer.recoveryCapability + '%' : 'Chưa cập nhật'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Thông tin công nợ */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Thông tin công nợ</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Số công nợ hiện tại:</span>
                        <span className="text-gray-900 font-mono">
                          {selectedCustomer.currentDebt ? selectedCustomer.currentDebt.toLocaleString('vi-VN') + ' đ' : 'Chưa cập nhật'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Lãi suất phát sinh:</span>
                        <span className="text-gray-900">{selectedCustomer.interestRate ? selectedCustomer.interestRate + '%' : 'Chưa cập nhật'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Thông tin thanh toán & giao dịch */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Thông tin thanh toán & giao dịch</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Số tài khoản</TableHead>
                          <TableHead>Ngân hàng</TableHead>
                          <TableHead>Chủ tài khoản</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCustomer.bankAccounts?.map((account, index) => (
                          <TableRow key={index}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-mono">{account.accountNumber}</TableCell>
                            <TableCell>{account.bank}</TableCell>
                            <TableCell>{account.accountHolder}</TableCell>
                          </TableRow>
                        )) || (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center text-gray-500">
                              Chưa có thông tin tài khoản
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Lịch sử thanh toán và thu hồi */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Lịch sử thanh toán và thu hồi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Thời điểm</TableHead>
                          <TableHead>Hoạt động</TableHead>
                          <TableHead>Giá trị</TableHead>
                          <TableHead>Gói đầu tư</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCustomer.paymentHistory?.map((payment, index) => (
                          <TableRow key={index}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-mono text-sm">{payment.time}</TableCell>
                            <TableCell>{payment.activity}</TableCell>
                            <TableCell className="font-mono">{payment.value}</TableCell>
                            <TableCell>{payment.investmentPackage}</TableCell>
                          </TableRow>
                        )) || (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-gray-500">
                              Chưa có lịch sử thanh toán
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="investment-info" className="space-y-6">
                {/* Danh sách đầu tư hiện tại */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Danh sách đầu tư hiện tại</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Gói đầu tư</TableHead>
                          <TableHead>Tổng hạn mức</TableHead>
                          <TableHead>Đã sử dụng</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCustomer.currentInvestments?.map((investment, index) => (
                          <TableRow key={index}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">{investment.package}</TableCell>
                            <TableCell className="font-mono">{investment.totalLimit.toLocaleString('vi-VN')} đ</TableCell>
                            <TableCell className="font-mono">{investment.usedAmount.toLocaleString('vi-VN')} đ</TableCell>
                          </TableRow>
                        )) || (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center text-gray-500">
                              Chưa có gói đầu tư nào
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Chi tiết hạn mức đầu tư */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Chi tiết hạn mức đầu tư</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Loại định mức</TableHead>
                          <TableHead>Giá trị hạn mức</TableHead>
                          <TableHead>Đã sử dụng</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCustomer.investmentLimits?.map((limit, index) => (
                          <TableRow key={index}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">{limit.limitType}</TableCell>
                            <TableCell className="font-mono">{limit.limitValue.toLocaleString('vi-VN')} đ</TableCell>
                            <TableCell className="font-mono">{limit.usedAmount.toLocaleString('vi-VN')} đ</TableCell>
                          </TableRow>
                        )) || (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center text-gray-500">
                              Chưa có thông tin hạn mức
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Lịch sử thanh toán định mức */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Lịch sử thanh toán định mức</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Thời điểm</TableHead>
                          <TableHead>Loại dịch vụ</TableHead>
                          <TableHead>Mã giao dịch</TableHead>
                          <TableHead>Giá trị</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCustomer.limitPaymentHistory?.map((payment, index) => (
                          <TableRow key={index}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-mono text-sm">{payment.time}</TableCell>
                            <TableCell>{payment.serviceType}</TableCell>
                            <TableCell className="font-mono text-sm">{payment.transactionCode}</TableCell>
                            <TableCell className="font-mono">{payment.value.toLocaleString('vi-VN')} đ</TableCell>
                          </TableRow>
                        )) || (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-gray-500">
                              Chưa có lịch sử thanh toán định mức
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="agricultural-info" className="space-y-6">
                {/* Hoạt động quản lý */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Hoạt động quản lý</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Trạm dịch vụ:</span>
                      <span className="text-gray-900">{selectedCustomer.serviceStation || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Nhân viên chăm sóc:</span>
                      <span className="text-gray-900">{selectedCustomer.careStaff || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Trưởng trạm:</span>
                      <span className="text-gray-900">{selectedCustomer.stationManager || 'Chưa cập nhật'}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Danh sách thửa đất canh tác */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Danh sách thửa đất canh tác</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Mã thửa đất</TableHead>
                          <TableHead>Địa chỉ</TableHead>
                          <TableHead>Diện tích</TableHead>
                          <TableHead>Cây trồng hiện</TableHead>
                          <TableHead>Tọa độ</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCustomer.landParcels?.map((parcel, index) => (
                          <TableRow key={index}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-mono">{parcel.landCode}</TableCell>
                            <TableCell>{parcel.address}</TableCell>
                            <TableCell>{parcel.area}</TableCell>
                            <TableCell>{parcel.currentCrop}</TableCell>
                            <TableCell>
                              {parcel.coordinates === 'Link' ? (
                                <Button variant="link" className="p-0 h-auto text-blue-600 hover:text-blue-800">
                                  Link
                                </Button>
                              ) : (
                                parcel.coordinates || '-'
                              )}
                            </TableCell>
                          </TableRow>
                        )) || (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center text-gray-500">
                              Chưa có thông tin thửa đất
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Lịch sử sử dụng dịch vụ nông nghiệp */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">Lịch sử sử dụng dịch vụ nông nghiệp</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Thời gian</TableHead>
                          <TableHead>Loại dịch vụ</TableHead>
                          <TableHead>Thửa đất</TableHead>
                          <TableHead>Hạng mục dịch vụ</TableHead>
                          <TableHead>Nhà thầu</TableHead>
                          <TableHead>Mã yêu cầu</TableHead>
                          <TableHead>Giá trị</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCustomer.serviceUsageHistory && selectedCustomer.serviceUsageHistory.length > 0 ? (
                          selectedCustomer.serviceUsageHistory.map((service, index) => (
                            <TableRow key={index}>
                              <TableCell>{index + 1}</TableCell>
                              <TableCell className="font-mono text-sm">{service.time}</TableCell>
                              <TableCell>{service.serviceType}</TableCell>
                              <TableCell className="font-mono">{service.landPlot}</TableCell>
                              <TableCell>{service.serviceItem}</TableCell>
                              <TableCell>{service.contractor}</TableCell>
                              <TableCell className="font-mono text-sm">{service.requestId}</TableCell>
                              <TableCell className="font-mono">{service.value}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={8} className="text-center text-gray-500">
                              Chưa có lịch sử sử dụng dịch vụ
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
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
    </div>
  );
}