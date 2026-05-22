import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { useAuthStore } from './store/useAuthStore';
import { UserRole } from 'shared-domain/admin';
import { Toaster } from "shared-ui/components/ui/sonner";
import { TooltipProvider } from "shared-ui/components/ui/tooltip";

// Import pages
import { DashboardPage as Dashboard } from './pages/admin/Dashboard';
import { CustomersPage as Customers } from './pages/admin/Customers';
import { BillingPage as Billing } from './pages/admin/Billing';
import { InvoiceDetailPage as InvoiceDetail } from './pages/admin/InvoiceDetail';
import { ProductsPage as Products } from './pages/admin/Products';
import { ProductDetailPage as ProductDetail } from './pages/admin/ProductDetail';
import { NewProductPage as NewProduct } from './pages/admin/NewProduct';
import { LicensesPage as Licenses } from './pages/admin/Licenses';
import { AuditLogPage as AuditLog } from './pages/admin/AuditLog';
import { SettingsPage as Settings } from './pages/admin/Settings';
import { CustomerDetailPage as CustomerDetail } from './pages/admin/CustomerDetail';
import { CustomerSubscriptionDetailPage as CustomerSubscriptionDetail } from './pages/admin/CustomerSubscriptionDetail';
import { HelpDocsPage as HelpDocs } from './pages/admin/HelpDocs';

// Placeholder Pages
const NotFound = () => <div>404 - Page Not Found</div>;
const Unauthorized = () => <div>403 - Insufficient Permissions</div>;
const Login = () => <div>Sign In Page Placeholder</div>;
const MFA = () => <div>MFA Verification Placeholder</div>;

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default function App() {
  return (
    <TooltipProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/mfa" element={<MFA />} />
          
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout><Outlet /></DashboardLayout>}>
              <Route path="/admin" element={<Dashboard />} />
              <Route path="/admin/customers" element={<Customers />} />
              <Route path="/admin/customers/:orgId" element={<CustomerDetail />} />
              <Route path="/admin/customers/:orgId/subscriptions/:subscriptionId" element={<CustomerSubscriptionDetail />} />
              
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'BILLING_ADMIN']} />}>
                <Route path="/admin/billing" element={<Billing />} />
                <Route path="/admin/billing/:invoiceId" element={<InvoiceDetail />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'PRODUCT_ADMIN']} />}>
                <Route path="/admin/products" element={<Products />} />
                <Route path="/admin/products/new" element={<NewProduct />} />
                <Route path="/admin/products/:productId" element={<ProductDetail />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'BILLING_ADMIN', 'SUPPORT']} />}>
                <Route path="/admin/licenses" element={<Licenses />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
                <Route path="/admin/audit" element={<AuditLog />} />
                <Route path="/admin/settings" element={<Settings />} />
              </Route>

              <Route path="/admin/help" element={<HelpDocs />} />
            </Route>
          </Route>

          <Route path="/unauthorized" element={<DashboardLayout><Unauthorized /></DashboardLayout>} />
          <Route path="*" element={<DashboardLayout><NotFound /></DashboardLayout>} />
        </Routes>
        <Toaster position="bottom-right" closeButton />
      </BrowserRouter>
    </TooltipProvider>
  );
}
