import React, { ReactNode, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import logoAgrios from '../../assets/logo_agrios.jpg';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider, 
  SidebarTrigger 
} from '@/components/ui/sidebar';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  ShoppingCart, 
  Settings, 
  LogOut, 
  User,
  Leaf,
  UserPlus,
  TrendingUp,
  ChevronDown,
  ChevronRight,
  Building,
  ClipboardList,
  Warehouse,
  ArrowDownToLine,
  ArrowUpFromLine,
  MessageSquare,
  Pill,
  Wrench,
  Building2,
  MapPin,
  Shield,
  Sprout,
  DollarSign,
  BookOpen,
  Calculator,
  Newspaper
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { getRoleDisplayName } from '@/lib/auth';

interface AdminLayoutProps {
  children: ReactNode;
}

interface SubmenuItem {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  roles: string[];
}

interface MenuItem {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  roles: string[];
  submenu?: SubmenuItem[];
}

const menuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
    roles: ['super_admin', 'user']
  },
  {
    title: 'Quản lý người dùng',
    icon: Users,
    href: '/users',
    roles: ['super_admin']
  },
  {
    title: 'Quản lý khách hàng',
    icon: Users,
    roles: ['super_admin', 'user'],
    submenu: [
      {
        title: 'Khách hàng tiềm năng',
        icon: UserPlus,
        href: '/customers/potential',
        roles: ['super_admin', 'user']
      },
      {
        title: 'Khách hàng đầu tư',
        icon: TrendingUp,
        href: '/customers/investment',
        roles: ['super_admin', 'user']
      }
    ]
  },
  {
    title: 'Quản lý nhà thầu',
    icon: Building,
    href: '/contractors',
    roles: ['super_admin', 'user']
  },
  {
    title: 'Quản lý yêu cầu dịch vụ',
    icon: ClipboardList,
    href: '/service-requests',
    roles: ['super_admin', 'user']
  },
  {
    title: 'Quản lý đơn hàng',
    icon: ShoppingCart,
    href: '/orders',
    roles: ['super_admin', 'user']
  },
  // {
  //   title: 'Sản phẩm',
  //   icon: Package,
  //   href: '/products',
  //   roles: ['super_admin', 'user']
  // },
  {
    title: 'Quản lý tồn kho',
    icon: Warehouse,
    roles: ['super_admin', 'user'],
    submenu: [
      {
        title: 'Tồn kho',
        icon: Warehouse,
        href: '/inventory/stock',
        roles: ['super_admin', 'user']
      },
      {
        title: 'Nhập kho',
        icon: ArrowDownToLine,
        href: '/inventory/import',
        roles: ['super_admin', 'user']
      },
      {
        title: 'Xuất kho',
        icon: ArrowUpFromLine,
        href: '/inventory/export',
        roles: ['super_admin', 'user']
      }
    ]
  },
  {
    title: 'Yêu cầu tư vấn',
    icon: MessageSquare,
    roles: ['super_admin', 'user'],
    submenu: [
      {
        title: 'Yêu cầu mua thuốc',
        icon: Pill,
        href: '/consultation/medicine-requests',
        roles: ['super_admin', 'user']
      },
      {
        title: 'Yêu cầu mua mmtb nông nghiệp',
        icon: Wrench,
        href: '/consultation/equipment-requests',
        roles: ['super_admin', 'user']
      }
    ]
  },
  {
    title: 'Danh sách Trạm dịch vụ',
    icon: Building2,
    href: '/service-stations',
    roles: ['super_admin']
  },
  {
    title: 'Quản lý khu vực hoạt động',
    icon: MapPin,
    href: '/activity-areas',
    roles: ['super_admin']
  },
  {
    title: 'Quản lý phân quyền',
    icon: Shield,
    href: '/permissions',
    roles: ['super_admin']
  },
  {
    title: 'Quản lý dịch vụ nông nghiệp',
    icon: Sprout,
    href: '/agricultural-services',
    roles: ['super_admin']
  },
  {
    title: 'Quản lý vật tư nông nghiệp',
    icon: Package,
    href: '/agricultural-supplies',
    roles: ['super_admin']
  },
  {
    title: 'Quản lý máy móc thiết bị nông nghiệp',
    icon: Wrench,
    href: '/agricultural-equipment',
    roles: ['super_admin']
  },
  {
    title: 'Chính sách giá',
    icon: DollarSign,
    href: '/price-policy',
    roles: ['super_admin']
  },
  {
    title: 'Danh mục quy trình canh tác',
    icon: BookOpen,
    href: '/cultivation-processes',
    roles: ['super_admin']
  },
  {
    title: 'Đối soát và thanh toán',
    icon: Calculator,
    href: '/reconciliation-payment',
    roles: ['super_admin']
  },
  {
    title: 'Tin tức',
    icon: Newspaper,
    href: '/news',
    roles: ['super_admin']
  },
  {
    title: 'Cài đặt',
    icon: Settings,
    href: '/settings',
    roles: ['super_admin']
  },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['Quản lý khách hàng', 'Quản lý tồn kho', 'Yêu cầu tư vấn']);

  const filteredMenuItems = menuItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  const toggleMenu = (menuTitle: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuTitle) 
        ? prev.filter(title => title !== menuTitle)
        : [...prev, menuTitle]
    );
  };

  const isSubmenuActive = (submenu: SubmenuItem[]) => {
    return submenu.some(item => location.pathname === item.href);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar className="border-r border-green-200">
          <SidebarContent className="bg-green-50">
            <div className="p-4 border-b border-green-200">
              <div className="flex flex-col items-center space-x-2">
              <img src={logoAgrios} alt="Logo Agrios" className="w-13 h-10 object-fill" />
                {/* <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                  
                </div> */}
                {/* <span className="font-bold text-green-800">Agriculture One Stop Platform</span> */}
                <span className="font-bold text-green-800 whitespace-nowrap text-sm">Agriculture One Stop Platform</span>
              </div>
            </div>
            
            <SidebarGroup>
              <SidebarGroupLabel className="text-green-700">Menu chính</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {filteredMenuItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      {item.submenu ? (
                        <div>
                          <SidebarMenuButton 
                            onClick={() => toggleMenu(item.title)}
                            className={`text-green-700 hover:bg-green-100 w-full justify-between ${
                              isSubmenuActive(item.submenu) ? 'bg-green-100' : ''
                            }`}
                          >
                            <div className="flex items-center">
                              <item.icon className="w-4 h-4 mr-2" />
                              <span>{item.title}</span>
                            </div>
                            {expandedMenus.includes(item.title) ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </SidebarMenuButton>
                          
                          {expandedMenus.includes(item.title) && (
                            <div className="ml-6 mt-1 space-y-1">
                              {item.submenu
                                .filter(subItem => user && subItem.roles.includes(user.role))
                                .map((subItem) => (
                                <Link 
                                  key={subItem.href}
                                  to={subItem.href}
                                  className={`flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
                                    location.pathname === subItem.href
                                      ? 'bg-green-200 text-green-800 font-medium'
                                      : 'text-green-600 hover:bg-green-100'
                                  }`}
                                >
                                  <subItem.icon className="w-4 h-4 mr-2" />
                                  <span>{subItem.title}</span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <SidebarMenuButton 
                          asChild
                          isActive={location.pathname === item.href}
                          className="text-green-700 hover:bg-green-100 data-[active=true]:bg-green-200"
                        >
                          <Link to={item.href!}>
                            <item.icon className="w-4 h-4" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          <header className="border-b border-green-200 bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <SidebarTrigger className="text-green-600" />
                <h1 className="text-xl font-semibold text-green-800">
                  Hệ thống quản trị
                </h1>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-green-600 text-white">
                        {user?.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                      <p className="text-xs leading-none text-green-600 font-medium">
                        {user && getRoleDisplayName(user.role)}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Hồ sơ</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Đăng xuất</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 p-6 bg-green-50/30">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}