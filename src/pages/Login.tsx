import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAzureAuth } from '@/hooks/useAzureAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Leaf } from 'lucide-react';
import logoAgrios from '@/assets/logo_agrios_1.png';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { user, login, isLoading, error } = useAuth();
  const { loginWithAzure, isLoading: azureLoading } = useAzureAuth();
  const navigate = useNavigate();

  // Auto redirect when user is logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      return;
    }

    const success = await login(email, password);
    console.log(success);
    if (success) {
      navigate('/dashboard');
    }
  };

  const handleAzureLogin = async () => {
    await loginWithAzure();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            {/* <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
              <Leaf className="w-8 h-8 text-white" />
            </div> */}
            <img src={logoAgrios} alt="Logo Agrios" className="w-15 h-7 object-fill" />
          </div>
          <CardTitle className="text-2xl font-bold text-green-800">
            Agriculture Center
          </CardTitle>
          <CardDescription className="text-green-600">
            Đăng nhập vào hệ thống quản trị
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@agriculture.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-green-200 focus:border-green-500"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mật khẩu</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-green-200 focus:border-green-500"
                required
              />
            </div>
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-600">
                  {error}
                </AlertDescription>
              </Alert>
            )}
            <Button 
              type="submit" 
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang đăng nhập...
                </>
              ) : (
                'Đăng nhập'
              )}
            </Button>
          </form>
          
          <div className="mt-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Hoặc</span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full mt-4"
              onClick={handleAzureLogin}
              disabled={azureLoading || isLoading}
            >
              {azureLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang đăng nhập với Azure...
                </>
              ) : (
                'Đăng nhập với Azure Portal'
              )}
            </Button>
          </div>
          
          <div className="mt-6 text-sm text-green-600 space-y-2">
            <p className="font-semibold">Tài khoản demo:</p>
            <p>Super Admin: admin@agriculture.com / Admin123</p>
            <p>Nhân viên: user@agriculture.com / User@123</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}