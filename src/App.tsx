import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { Card } from './components/ui';
import { AuthProvider, DataProvider, ToastProvider } from './context';
import { LoginPage, ProtectedRoute, RoleGuard } from './features/auth';

function ModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card title={title} subtitle="Phase 3–7 Module">
      <p className="text-sm text-[#475569]">{description}</p>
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
                <Route
                  path="/dashboard"
                  element={
                    <ModulePlaceholder
                      title="Overview Dashboard"
                      description="Executive KPIs, PKR revenue charts, and recent activity feed will be implemented here."
                    />
                  }
                />
                <Route
                  path="/customers"
                  element={
                    <ModulePlaceholder
                      title="Customers"
                      description="Customer directory, search/filter, and CRM notes will be implemented here."
                    />
                  }
                />
                <Route
                  path="/customers/:id"
                  element={
                    <ModulePlaceholder
                      title="Customer Detail"
                      description="Customer profile, linked projects, invoices, and notes will be implemented here."
                    />
                  }
                />
                <Route
                  path="/projects"
                  element={
                    <ModulePlaceholder
                      title="Projects"
                      description="Project portfolio, PKR budgets, and delivery progress will be implemented here."
                    />
                  }
                />
                <Route
                  path="/projects/:id"
                  element={
                    <ModulePlaceholder
                      title="Project Detail"
                      description="Project overview, assigned team, tasks, and linked invoices will be implemented here."
                    />
                  }
                />
                <Route
                  path="/tasks"
                  element={
                    <ModulePlaceholder
                      title="Tasks"
                      description="Kanban & list task management board will be implemented here."
                    />
                  }
                />
                <Route
                  path="/finance"
                  element={
                    <ModulePlaceholder
                      title="Finance & Invoicing"
                      description="PKR invoices, Raast/IBFT payment recording, and ledger will be implemented here."
                    />
                  }
                />
                <Route
                  path="/team"
                  element={
                    <ModulePlaceholder
                      title="Team Directory"
                      description="Team members, roles, and workload overview will be implemented here."
                    />
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <ModulePlaceholder
                      title="Reports & Analytics"
                      description="Revenue, project health, and CSV export reports will be implemented here."
                    />
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <RoleGuard allowedRoles={['admin']}>
                      <ModulePlaceholder
                        title="Workspace Settings"
                        description="Organization profile, PKR tax defaults, and preferences will be implemented here."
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
