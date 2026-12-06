import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { AuthProvider, DataProvider, ToastProvider, useAuth } from './context';
import { LoginPage, ProtectedRoute, RoleGuard } from './features/auth';
import { DashboardPage } from './features/dashboard';
import { InventoryPage } from './features/inventory';
import { MenuManagementPage } from './features/menu';
import { OrdersKitchenPage } from './features/orders';
import { PosTerminalPage } from './features/pos';
import { ReportsPage } from './features/reports';
import { SettingsPage } from './features/settings';
import { StaffManagementPage } from './features/staff';

function RoleHomeRedirect() {
  const { role } = useAuth();
  return <Navigate to={role === 'cashier' ? '/pos' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <DataProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                element={
                  <ProtectedRoute>
                    <AppShell />
                  </ProtectedRoute>
                }
              >
                <Route path="/" element={<RoleHomeRedirect />} />
                <Route
                  path="/dashboard"
                  element={
                    <RoleGuard allowedRoles={['admin', 'manager']}>
                      <DashboardPage />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/pos"
                  element={
                    <RoleGuard allowedRoles={['admin', 'manager', 'cashier']}>
                      <PosTerminalPage />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <RoleGuard allowedRoles={['admin', 'manager', 'cashier']}>
                      <OrdersKitchenPage />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/menu"
                  element={
                    <RoleGuard allowedRoles={['admin', 'manager']}>
                      <MenuManagementPage />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/inventory"
                  element={
                    <RoleGuard allowedRoles={['admin', 'manager']}>
                      <InventoryPage />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/staff"
                  element={
                    <RoleGuard allowedRoles={['admin']}>
                      <StaffManagementPage />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <RoleGuard allowedRoles={['admin', 'manager']}>
                      <ReportsPage />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <RoleGuard allowedRoles={['admin']}>
                      <SettingsPage />
                    </RoleGuard>
                  }
                />
              </Route>
              <Route path="*" element={<RoleHomeRedirect />} />
            </Routes>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
