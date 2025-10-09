import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Package } from 'lucide-react';

export default function AgriculturalSuppliesManagement() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <Package className="w-6 h-6 mr-2" />
            Quản lý vật tư nông nghiệp
          </h1>
          <p className="text-green-600">Quản lý vật tư và nguyên liệu nông nghiệp</p>
        </div>
      </div>

      {/* Content */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Quản lý vật tư nông nghiệp</CardTitle>
          <CardDescription>
            Trang này đang được phát triển. Nội dung sẽ được cập nhật sớm.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Package className="w-16 h-16 mx-auto text-green-300 mb-4" />
            <p className="text-green-600">Chức năng đang được phát triển</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
