import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen } from 'lucide-react';

export default function CultivationProcessCatalog() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <BookOpen className="w-6 h-6 mr-2" />
            Danh mục quy trình canh tác
          </h1>
          <p className="text-green-600">Quản lý danh mục các quy trình canh tác</p>
        </div>
      </div>

      {/* Content */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Danh mục quy trình canh tác</CardTitle>
          <CardDescription>
            Trang này đang được phát triển. Nội dung sẽ được cập nhật sớm.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <BookOpen className="w-16 h-16 mx-auto text-green-300 mb-4" />
            <p className="text-green-600">Chức năng đang được phát triển</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
