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
import ServiceStations from './pages/ServiceStations';
import ActivityAreaManagement from './pages/ActivityAreaManagement';
import PermissionManagement from './pages/PermissionManagement';
import AgriculturalServiceManagement from './pages/AgriculturalServiceManagement';
import AgriculturalSuppliesManagement from './pages/AgriculturalSuppliesManagement';
import AgriculturalEquipmentManagement from './pages/AgriculturalEquipmentManagement';
import PricePolicy from './pages/PricePolicy';
import CultivationProcessCatalog from './pages/CultivationProcessCatalog';
import ReconciliationAndPayment from './pages/ReconciliationAndPayment';
import ArticleManagement from './pages/ArticleManagement';
import News from './pages/News';
import UserProfile from './pages/UserProfile';
import PolicyManagement from './pages/PolicyManagement';
import AzureCallback from './pages/AzureCallback';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();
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
        path="/auth/azure/callback" 
        element={<AzureCallback />} 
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
      <Route
        path="/service-stations"
        element={
          <ProtectedRoute>
            <ServiceStations />
          </ProtectedRoute>
        }
      />
      <Route
        path="/activity-areas"
        element={
          <ProtectedRoute>
            <ActivityAreaManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/permissions"
        element={
          <ProtectedRoute>
            <PolicyManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agricultural-services"
        element={
          <ProtectedRoute>
            <AgriculturalServiceManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agricultural-supplies"
        element={
          <ProtectedRoute>
            <AgriculturalSuppliesManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agricultural-equipment"
        element={
          <ProtectedRoute>
            <AgriculturalEquipmentManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/price-policy"
        element={
          <ProtectedRoute>
            <PricePolicy />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cultivation-processes"
        element={
          <ProtectedRoute>
            <CultivationProcessCatalog />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reconciliation-payment"
        element={
          <ProtectedRoute>
            <ReconciliationAndPayment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/articles"
        element={
          <ProtectedRoute>
            <ArticleManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/news"
        element={
          <ProtectedRoute>
            <News />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <UserProfile />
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