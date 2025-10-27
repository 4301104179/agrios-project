import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Package, ShoppingCart, TrendingUp, Leaf, Sprout } from 'lucide-react';
import { getRoleDisplayName } from '@/lib/auth';
import logoAgrios from '@/assets/logo_agrios_1.png';

export default function Dashboard() {
  const { user } = useAuth();

  const stats = [
    {
      title: 'Tổng người dùng',
      value: '1,234',
      change: '+12%',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Sản phẩm',
      value: '856',
      change: '+5%',
      icon: Package,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Đơn hàng',
      value: '2,341',
      change: '+18%',
      icon: ShoppingCart,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Doanh thu',
      value: '₫125M',
      change: '+22%',
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  const recentActivities = [
    {
      id: 1,
      action: 'Đơn hàng mới',
      description: 'Khách hàng Nguyễn Văn A đã đặt hàng phân bón NPK',
      time: '5 phút trước',
      type: 'order'
    },
    {
      id: 2,
      action: 'Sản phẩm mới',
      description: 'Thêm thuốc trừ sâu Bio-Protect vào kho',
      time: '1 giờ trước',
      type: 'product'
    },
    {
      id: 3,
      action: 'Người dùng mới',
      description: 'Tài khoản mới đăng ký: farmer@example.com',
      time: '2 giờ trước',
      type: 'user'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-4">
          {/* <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Leaf className="w-6 h-6" />
          </div> */}
          <div>
            <h1 className="text-2xl font-bold">
              Chào mừng, {user?.name}!
            </h1>
            <p className="text-green-100">
              Vai trò: <Badge variant="secondary" className="bg-white/20 text-white">
                {user && getRoleDisplayName(user.role)}
              </Badge>
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-800">
                {stat.title}
              </CardTitle>
              <div className={`w-8 h-8 rounded-full ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">{stat.value}</div>
              <p className="text-xs text-green-600">
                <span className="text-green-700 font-medium">{stat.change}</span> so với tháng trước
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-green-200">
          <CardHeader>
            <CardTitle className="text-green-800 flex items-center">
              <Sprout className="w-5 h-5 mr-2" />
              Hoạt động gần đây
            </CardTitle>
            <CardDescription>
              Các hoạt động mới nhất trong hệ thống
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg bg-green-50">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-900">
                      {activity.action}
                    </p>
                    <p className="text-sm text-green-600">
                      {activity.description}
                    </p>
                    <p className="text-xs text-green-500 mt-1">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader>
            <CardTitle className="text-green-800">Thống kê nhanh</CardTitle>
            <CardDescription>
              Tổng quan về hoạt động kinh doanh
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-green-700">Sản phẩm bán chạy</span>
                <span className="font-medium text-green-900">Phân bón NPK</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-green-700">Khu vực bán nhiều</span>
                <span className="font-medium text-green-900">Đồng bằng sông Cửu Long</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-green-700">Khách hàng VIP</span>
                <span className="font-medium text-green-900">156 khách hàng</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}