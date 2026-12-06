import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { Card } from './components/ui';
import { AuthProvider, DataProvider, ToastProvider } from './context';
import { LoginPage, ProtectedRoute, RoleGuard } from './features/auth';
import { DashboardPage } from './features/dashboard';
import { PosTerminalPage } from './features/pos';

function ModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card title={title} subtitle="Phase 5–7 Module">
      <p className="text-sm text-[#5C5852]">{description}</p>
    </Card>
  );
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
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/pos" element={<PosTerminalPage />} />
                <Route
                  path="/orders"
                  element={
                    <ModulePlaceholder
                      title="Orders & Kitchen Queue"
                      description="Live Kitchen Display System (KDS) and order history will be implemented in Phase 5."
                    />
                  }
                />
                <Route
                  path="/menu"
                  element={
                    <ModulePlaceholder
                      title="Menu & Recipes"
                      description="Menu items, PKR pricing, modifiers, and recipe ingredient mapping will be implemented in Phase 6."
                    />
                  }
                />
                <Route
                  path="/inventory"
                  element={
                    <ModulePlaceholder
                      title="Stock & Suppliers"
                      description="Raw ingredient stock levels, low-stock alerts, and restocking will be implemented in Phase 6."
                    />
                  }
                />
                <Route
                  path="/staff"
                  element={
                    <ModulePlaceholder
                      title="Staff & Shifts"
                      description="Branch staff directory, shifts, and POS PINs will be implemented in Phase 7."
                    />
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <ModulePlaceholder
                      title="Sales & Food Cost Reports"
                      description="Category revenue, payment breakdown, and CSV exports will be implemented in Phase 7."
                    />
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
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
