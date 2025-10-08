import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import AdminLayout from '@/components/Layout/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/UserManagement';
import PotentialCustomers from './pages/PotentialCustomers';
import InvestmentCustomers from './pages/InvestmentCustomers';
import ContractorManagement from './pages/ContractorManagement';
import ServiceRequestManagement from './pages/ServiceRequestManagement';
import OrderManagement from './pages/OrderManagement';
import InventoryStock from './pages/InventoryStock';
import InventoryImport from './pages/InventoryImport';
import InventoryExport from './pages/InventoryExport';
import MedicineRequests from './pages/MedicineRequests';
import EquipmentRequests from './pages/EquipmentRequests';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();
console.log("test");
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <AdminLayout>{children}</AdminLayout>;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route 
        path="/login" 
        element={user ? <Navigate to="/dashboard" replace /> : <Login />} 
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <UserManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers/potential"
        element={
          <ProtectedRoute>
            <PotentialCustomers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customers/investment"
        element={
          <ProtectedRoute>
            <InvestmentCustomers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contractors"
        element={
          <ProtectedRoute>
            <ContractorManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/service-requests"
        element={
          <ProtectedRoute>
            <ServiceRequestManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <OrderManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/inventory/stock"
        element={
          <ProtectedRoute>
            <InventoryStock />
          </ProtectedRoute>
        }
      />
      <Route
        path="/inventory/import"
        element={
          <ProtectedRoute>
            <InventoryImport />
          </ProtectedRoute>
        }
      />
      <Route
        path="/inventory/export"
        element={
          <ProtectedRoute>
            <InventoryExport />
          </ProtectedRoute>
        }
      />
      <Route
        path="/consultation/medicine-requests"
        element={
          <ProtectedRoute>
            <MedicineRequests />
          </ProtectedRoute>
        }
      />
      <Route
        path="/consultation/equipment-requests"
        element={
          <ProtectedRoute>
            <EquipmentRequests />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;