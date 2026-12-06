import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { Card } from './components/ui';
import { AuthProvider, DataProvider, ToastProvider, useAuth } from './context';
import { LoginPage, ProtectedRoute, RoleGuard } from './features/auth';
import { DashboardPage } from './features/dashboard';
import { OrdersKitchenPage } from './features/orders';
import { PosTerminalPage } from './features/pos';

function ModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card title={title} subtitle="Phase 6–7 Module">
      <p className="text-sm text-[#5C5852]">{description}</p>
    </Card>
  );
}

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
                      <ModulePlaceholder
                        title="Menu & Recipes"
                        description="Menu items, PKR pricing, modifiers, and recipe ingredient mapping will be implemented in Phase 6."
                      />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/inventory"
                  element={
                    <RoleGuard allowedRoles={['admin', 'manager']}>
                      <ModulePlaceholder
                        title="Stock & Suppliers"
                        description="Raw ingredient stock levels, low-stock alerts, and restocking will be implemented in Phase 6."
                      />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/staff"
                  element={
                    <RoleGuard allowedRoles={['admin']}>
                      <ModulePlaceholder
                        title="Staff & Shifts"
                        description="Branch staff directory, shifts, and POS PINs will be implemented in Phase 7."
                      />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <RoleGuard allowedRoles={['admin', 'manager']}>
                      <ModulePlaceholder
                        title="Sales & Food Cost Reports"
                        description="Category revenue, payment breakdown, and CSV exports will be implemented in Phase 7."
                      />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <RoleGuard allowedRoles={['admin']}>
                      <ModulePlaceholder
                        title="Brand & Receipt Settings"
                        description="HotBites Kitchen brand profile, NTN/STRN, GST rate, and thermal receipt footer will be implemented in Phase 7."
                      />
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
