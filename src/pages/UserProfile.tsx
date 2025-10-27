import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, User, Mail, Phone, MapPin, Calendar, Shield, ArrowLeft, Edit3, Save, X, Wheat, Building2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { UserProfile, UpdateUserProfileRequest, FarmerInfo, SupplierInfo } from '@/services/api/types';

export default function UserProfile() {
  const navigate = useNavigate();
  const { getUserProfile, updateUserProfile } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<UpdateUserProfileRequest>({
    farmer: {
      cbnv: '',
      chuong_trinh_dau_tu: '',
      dt_canh_tac: 0,
      is_actived: true,
      is_ekyced: false,
      kenh_hop_tac_nn: '',
      kv_canh_tac: '',
      kv_dau_tu: '',
      loai_cay_trong: '',
      loai_hinh: '',
      loai_kh: '',
      ma_kh: ''
    },
    supplier: {},
    user: {
      name: '',
      email: '',
      phone: '',
      address: '',
      gender: '',
      date_of_birth: ''
    }
  });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const userProfile = await getUserProfile();
      setProfile(userProfile);
      
      // Initialize form data with current profile data
      setFormData({
        farmer: userProfile.farmer ? {
          cbnv: userProfile.farmer.cbnv || '',
          chuong_trinh_dau_tu: userProfile.farmer.chuong_trinh_dau_tu || '',
          dt_canh_tac: userProfile.farmer.dt_canh_tac || 0,
          is_actived: userProfile.farmer.is_actived ?? true,
          is_ekyced: userProfile.farmer.is_ekyced ?? false,
          kenh_hop_tac_nn: userProfile.farmer.kenh_hop_tac_nn || '',
          kv_canh_tac: userProfile.farmer.kv_canh_tac || '',
          kv_dau_tu: userProfile.farmer.kv_dau_tu || '',
          loai_cay_trong: userProfile.farmer.loai_cay_trong || '',
          loai_hinh: userProfile.farmer.loai_hinh || '',
          loai_kh: userProfile.farmer.loai_kh || '',
          ma_kh: userProfile.farmer.ma_kh || ''
        } : {
          cbnv: '',
          chuong_trinh_dau_tu: '',
          dt_canh_tac: 0,
          is_actived: true,
          is_ekyced: false,
          kenh_hop_tac_nn: '',
          kv_canh_tac: '',
          kv_dau_tu: '',
          loai_cay_trong: '',
          loai_hinh: '',
          loai_kh: '',
          ma_kh: ''
        },
        supplier: userProfile.supplier || {},
        user: {
          name: userProfile.user.name || '',
          email: userProfile.user.email || '',
          phone: userProfile.user.phone || '',
          address: userProfile.user.address || '',
          gender: userProfile.user.gender || '',
          date_of_birth: userProfile.user.date_of_birth || ''
        }
      });
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError('Không thể tải thông tin hồ sơ. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data to original profile data
    if (profile) {
      setFormData({
        farmer: profile.farmer ? {
          cbnv: profile.farmer.cbnv || '',
          chuong_trinh_dau_tu: profile.farmer.chuong_trinh_dau_tu || '',
          dt_canh_tac: profile.farmer.dt_canh_tac || 0,
          is_actived: profile.farmer.is_actived ?? true,
          is_ekyced: profile.farmer.is_ekyced ?? false,
          kenh_hop_tac_nn: profile.farmer.kenh_hop_tac_nn || '',
          kv_canh_tac: profile.farmer.kv_canh_tac || '',
          kv_dau_tu: profile.farmer.kv_dau_tu || '',
          loai_cay_trong: profile.farmer.loai_cay_trong || '',
          loai_hinh: profile.farmer.loai_hinh || '',
          loai_kh: profile.farmer.loai_kh || '',
          ma_kh: profile.farmer.ma_kh || ''
        } : {
          cbnv: '',
          chuong_trinh_dau_tu: '',
          dt_canh_tac: 0,
          is_actived: true,
          is_ekyced: false,
          kenh_hop_tac_nn: '',
          kv_canh_tac: '',
          kv_dau_tu: '',
          loai_cay_trong: '',
          loai_hinh: '',
          loai_kh: '',
          ma_kh: ''
        },
        supplier: profile.supplier || {},
        user: {
          name: profile.user.name || '',
          email: profile.user.email || '',
          phone: profile.user.phone || '',
          address: profile.user.address || '',
          gender: profile.user.gender || '',
          date_of_birth: profile.user.date_of_birth || ''
        }
      });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    
    try {
      const updatedProfile = await updateUserProfile(formData);
      setProfile(updatedProfile);
      setIsEditing(false);
      
      toast.success("Cập nhật thành công", {
        description: "Thông tin hồ sơ đã được cập nhật thành công.",
      });
    } catch (err) {
      console.error('Error updating user profile:', err);
      const errorMessage = err instanceof Error ? err.message : 'Có lỗi xảy ra khi cập nhật hồ sơ';
      setError(errorMessage);
      
      toast.error("Cập nhật thất bại", {
        description: errorMessage,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof UpdateUserProfileRequest['user'], value: string) => {
    setFormData(prev => ({
      ...prev,
      user: {
        ...prev.user,
        [field]: value
      }
    }));
  };

  const handleFarmerInputChange = (field: keyof FarmerInfo, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      farmer: {
        ...prev.farmer!,
        [field]: value
      }
    }));
  };

  const handleSupplierInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      supplier: {
        ...prev.supplier,
        [field]: value
      }
    }));
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Chưa cập nhật';
    try {
      return new Date(dateString).toLocaleDateString('vi-VN');
    } catch {
      return 'Chưa cập nhật';
    }
  };

  const getAccountTypeDisplay = (type: string) => {
    switch (type) {
      case 'email':
        return 'Email';
      case 'phone':
        return 'Số điện thoại';
      default:
        return type;
    }
  };

  const getGenderDisplay = (gender: string) => {
    switch (gender) {
      case 'male':
        return 'Nam';
      case 'female':
        return 'Nữ';
      case 'other':
        return 'Khác';
      default:
        return gender || 'Chưa cập nhật';
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-green-50/30 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-green-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Đang tải thông tin hồ sơ...</h2>
          <p className="text-gray-600">Vui lòng chờ trong giây lát</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-green-50/30 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-red-800 mb-2">Lỗi tải dữ liệu</h2>
            <p className="text-red-600 mb-4">{error}</p>
            <div className="space-x-3">
              <Button onClick={fetchUserProfile} variant="outline">
                Thử lại
              </Button>
              <Button onClick={handleGoBack} variant="ghost">
                Quay lại
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50/30">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleGoBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại
            </Button>
            
            {!isEditing ? (
              <Button 
                onClick={handleEdit}
                className="flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" />
                Chỉnh sửa
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Hủy
                </Button>
                <Button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-2"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {isSaving ? 'Đang lưu...' : 'Lưu'}
                </Button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Thông tin hồ sơ</h1>
              <p className="text-gray-600">
                {isEditing ? 'Chỉnh sửa thông tin cá nhân của bạn' : 'Xem và quản lý thông tin cá nhân của bạn'}
              </p>
            </div>
          </div>
        </div>

        {profile && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Account Information */}
              <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-600" />
                  Thông tin tài khoản
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">ID tài khoản</label>
                    <p className="text-lg font-semibold text-gray-900">{profile.id}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Loại tài khoản</label>
                    <div className="mt-1">
                      <Badge variant="secondary" className="text-sm">
                        {getAccountTypeDisplay(profile.type)}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Định danh</label>
                    <p className="text-lg text-gray-900">{profile.identifier}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Nhà cung cấp</label>
                    <p className="text-lg text-gray-900">{profile.provider || 'Không có'}</p>
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Ngày tạo</label>
                    <p className="text-lg text-gray-900">{formatDate(profile.created_at)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Cập nhật lần cuối</label>
                    <p className="text-lg text-gray-900">{formatDate(profile.updated_at)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* User Details */}
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-green-600" />
                  Thông tin cá nhân
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      Họ và tên
                    </Label>
                    {isEditing ? (
                      <Input
                        value={formData.user.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Nhập họ và tên"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg font-semibold text-gray-900 mt-1">
                        {profile.user.name || 'Chưa cập nhật'}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600 flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      Email
                    </Label>
                    {isEditing ? (
                      <Input
                        type="email"
                        value={formData.user.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="Nhập email"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.user.email || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      Số điện thoại
                    </Label>
                    {isEditing ? (
                      <Input
                        type="tel"
                        value={formData.user.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="Nhập số điện thoại"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.user.phone || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Ngày sinh
                    </Label>
                    {isEditing ? (
                      <Input
                        type="date"
                        value={formData.user.date_of_birth}
                        onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{formatDate(profile.user.date_of_birth)}</p>
                    )}
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      Địa chỉ
                    </Label>
                    {isEditing ? (
                      <Input
                        value={formData.user.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        placeholder="Nhập địa chỉ"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.user.address || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Giới tính</Label>
                    {isEditing ? (
                      <Select
                        value={formData.user.gender}
                        onValueChange={(value) => handleInputChange('gender', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Chọn giới tính" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Nam</SelectItem>
                          <SelectItem value="female">Nữ</SelectItem>
                          <SelectItem value="other">Khác</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{getGenderDisplay(profile.user.gender)}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
            </div>
            
            {/* Farmer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wheat className="w-5 h-5 text-green-600" />
                  Thông tin nông dân
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">CBNV</Label>
                    {isEditing ? (
                      <Input
                        value={formData.farmer?.cbnv || ''}
                        onChange={(e) => handleFarmerInputChange('cbnv', e.target.value)}
                        placeholder="Nhập CBNV"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.cbnv || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Chương trình đầu tư</Label>
                    {isEditing ? (
                      <Input
                        value={formData.farmer?.chuong_trinh_dau_tu || ''}
                        onChange={(e) => handleFarmerInputChange('chuong_trinh_dau_tu', e.target.value)}
                        placeholder="Nhập chương trình đầu tư"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.chuong_trinh_dau_tu || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Diện tích canh tác</Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={formData.farmer?.dt_canh_tac || ''}
                        onChange={(e) => handleFarmerInputChange('dt_canh_tac', Number(e.target.value))}
                        placeholder="Nhập diện tích"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.dt_canh_tac || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kênh hợp tác NN</Label>
                    {isEditing ? (
                      <Input
                        value={formData.farmer?.kenh_hop_tac_nn || ''}
                        onChange={(e) => handleFarmerInputChange('kenh_hop_tac_nn', e.target.value)}
                        placeholder="Nhập kênh hợp tác"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.kenh_hop_tac_nn || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Khu vực canh tác</Label>
                    {isEditing ? (
                      <Input
                        value={formData.farmer?.kv_canh_tac || ''}
                        onChange={(e) => handleFarmerInputChange('kv_canh_tac', e.target.value)}
                        placeholder="Nhập khu vực canh tác"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.kv_canh_tac || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Khu vực đầu tư</Label>
                    {isEditing ? (
                      <Input
                        value={formData.farmer?.kv_dau_tu || ''}
                        onChange={(e) => handleFarmerInputChange('kv_dau_tu', e.target.value)}
                        placeholder="Nhập khu vực đầu tư"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.kv_dau_tu || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Loại cây trồng</Label>
                    {isEditing ? (
                      <Select
                        value={formData.farmer?.loai_cay_trong || ''}
                        onValueChange={(value) => handleFarmerInputChange('loai_cay_trong', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Chọn loại cây trồng" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="no">Không</SelectItem>
                          <SelectItem value="rice">Lúa</SelectItem>
                          <SelectItem value="corn">Ngô</SelectItem>
                          <SelectItem value="vegetables">Rau củ</SelectItem>
                          <SelectItem value="fruits">Cây ăn quả</SelectItem>
                          <SelectItem value="other">Khác</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.loai_cay_trong || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Loại hình</Label>
                    {isEditing ? (
                      <Input
                        value={formData.farmer?.loai_hinh || ''}
                        onChange={(e) => handleFarmerInputChange('loai_hinh', e.target.value)}
                        placeholder="Nhập loại hình"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.loai_hinh || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Loại KH</Label>
                    {isEditing ? (
                      <Input
                        value={formData.farmer?.loai_kh || ''}
                        onChange={(e) => handleFarmerInputChange('loai_kh', e.target.value)}
                        placeholder="Nhập loại khách hàng"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.loai_kh || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Mã KH</Label>
                    {isEditing ? (
                      <Input
                        value={formData.farmer?.ma_kh || ''}
                        onChange={(e) => handleFarmerInputChange('ma_kh', e.target.value)}
                        placeholder="Nhập mã khách hàng"
                        className="mt-1"
                      />
                    ) : (
                      <p className="text-lg text-gray-900 mt-1">{profile.farmer?.ma_kh || 'Chưa cập nhật'}</p>
                    )}
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Label className="text-sm font-medium text-gray-600">Đã kích hoạt</Label>
                    {isEditing ? (
                      <Select
                        value={formData.farmer?.is_actived ? 'true' : 'false'}
                        onValueChange={(value) => handleFarmerInputChange('is_actived', value === 'true')}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Có</SelectItem>
                          <SelectItem value="false">Không</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge variant={profile.farmer?.is_actived ? "default" : "secondary"}>
                        {profile.farmer?.is_actived ? 'Đã kích hoạt' : 'Chưa kích hoạt'}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Label className="text-sm font-medium text-gray-600">Đã eKYC</Label>
                    {isEditing ? (
                      <Select
                        value={formData.farmer?.is_ekyced ? 'true' : 'false'}
                        onValueChange={(value) => handleFarmerInputChange('is_ekyced', value === 'true')}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Có</SelectItem>
                          <SelectItem value="false">Không</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge variant={profile.farmer?.is_ekyced ? "default" : "secondary"}>
                        {profile.farmer?.is_ekyced ? 'Đã eKYC' : 'Chưa eKYC'}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Supplier Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-green-600" />
                  Thông tin nhà cung cấp
                </CardTitle>
              </CardHeader>
              <CardContent>
                {profile.supplier && Object.keys(profile.supplier).length > 0 ? (
                  <div className="space-y-4">
                    {Object.entries(profile.supplier).map(([key, value]) => (
                      <div key={key}>
                        <Label className="text-sm font-medium text-gray-600 capitalize">
                          {key.replace(/_/g, ' ')}
                        </Label>
                        {isEditing ? (
                          <Input
                            value={String(value || '')}
                            onChange={(e) => handleSupplierInputChange(key, e.target.value)}
                            placeholder={`Nhập ${key.replace(/_/g, ' ')}`}
                            className="mt-1"
                          />
                        ) : (
                          <p className="text-lg text-gray-900 mt-1">{String(value) || 'Chưa cập nhật'}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Chưa có thông tin nhà cung cấp</p>
                    {isEditing && (
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => handleSupplierInputChange('company_name', '')}
                      >
                        Thêm thông tin nhà cung cấp
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex justify-end gap-3">
          <Button onClick={handleGoBack} variant="outline">
            Quay lại
          </Button>
          <Button onClick={fetchUserProfile} variant="default">
            Làm mới
          </Button>
        </div>
      </div>
    </div>
  );
}
