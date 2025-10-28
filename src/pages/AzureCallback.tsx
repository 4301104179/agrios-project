import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { authService } from '@/services/api/auth';
import { useAuth } from '@/contexts/AuthContext';
import { msalConfig } from '@/config/msalConfig';

export default function AzureCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isProcessing, setIsProcessing] = useState(true);
  const { setUser } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const state = searchParams.get('state');
        const error = searchParams.get('error');
        const errorDescription = searchParams.get('error_description');

        // Check if user canceled or there was an error
        if (error) {
          console.error('Azure login error:', error, errorDescription);
          toast.error('Đăng nhập Azure thất bại', { description: errorDescription || error });
          navigate('/login');
          return;
        }

        // Verify state to prevent CSRF attacks
        const storedState = sessionStorage.getItem('azure_auth_state');
        if (!state || state !== storedState) {
          console.error('State mismatch - possible CSRF attack');
          toast.error('Xác thực không hợp lệ');
          navigate('/login');
          return;
        }

        // Clear stored state
        sessionStorage.removeItem('azure_auth_state');

        if (code) {
          console.log('Azure authorization code received:', code);
          
          try {
            // Use authService to handle Azure callback
            const response = await authService.handleAzureCallback({
              code,
              redirect_uri: msalConfig.auth.redirectUri,
              state
            });

            console.log('Azure callback processed successfully:', response);
            // Update global user context immediately
            if (response.user) {
              setUser(response.user);
            }
            
            toast.success('Đăng nhập thành công');
            navigate('/dashboard');
          } catch (apiError: unknown) {
            console.error('Backend API error:', apiError);
            const message = typeof apiError === 'object' && apiError !== null && 'message' in apiError
              ? String((apiError as { message?: string }).message)
              : 'Không thể kết nối với server';
            toast.error('Xử lý đăng nhập thất bại', { 
              description: message 
            });
            navigate('/login');
          }
        } else {
          console.error('No authorization code received');
          toast.error('Không nhận được mã xác thực');
          navigate('/login');
        }
      } catch (error) {
        console.error('Azure callback error:', error);
        toast.error('Xử lý đăng nhập thất bại');
        navigate('/login');
      } finally {
        setIsProcessing(false);
      }
    };

    handleCallback();
  }, [searchParams, navigate, setUser]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">
          {isProcessing ? 'Đang xử lý đăng nhập...' : 'Hoàn tất'}
        </p>
      </div>
    </div>
  );
}
