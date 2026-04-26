import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login          from './pages/auth/Login';
import Register       from './pages/auth/Register';
import Dashboard      from './pages/pharmacist/Dashboard';
import LicenseRequest from './pages/pharmacist/LicenseRequest';
import Orders         from './pages/pharmacist/Orders';
import Sales          from './pages/pharmacist/Sales';
import DemandPrediction from './pages/pharmacist/DemandPrediction';
import Payments       from './pages/pharmacist/Payments';
import Notifications  from './pages/pharmacist/Notifications';

// Admin Pages
import AdminDashboard   from './pages/admin/AdminDashboard';
import LicenseApprovals from './pages/admin/LicenseApprovals';
import MedicineApprovals from './pages/admin/MedicineApprovals';
import GlobalSales      from './pages/admin/GlobalSales';
import DeliveryTracking from './pages/admin/DeliveryTracking';
import PremiumManagement from './pages/admin/PremiumManagement';

import SubscriptionPaywall from './pages/shared/SubscriptionPaywall';

function PremiumGuard({ children }) {
  const { user } = useAuth();
  if (user?.role === 'admin') return children;
  if (user?.premiumStatus !== 'premium') return <Navigate to="/paywall" replace />;
  return children;
}

function PrivateRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', fontFamily:'Inter,sans-serif', color:'#64748b' }}>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login"    element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> : <Register />} />
      <Route path="/paywall"  element={user ? <SubscriptionPaywall /> : <Navigate to="/login" replace />} />

      <Route path="/dashboard"      element={<PrivateRoute role="pharmacist"><PremiumGuard><Dashboard /></PremiumGuard></PrivateRoute>} />
      <Route path="/license"        element={<PrivateRoute role="pharmacist"><PremiumGuard><LicenseRequest /></PremiumGuard></PrivateRoute>} />
      <Route path="/orders"         element={<PrivateRoute role="pharmacist"><PremiumGuard><Orders /></PremiumGuard></PrivateRoute>} />
      <Route path="/sales"          element={<PrivateRoute role="pharmacist"><PremiumGuard><Sales /></PremiumGuard></PrivateRoute>} />
      <Route path="/demand"         element={<PrivateRoute role="pharmacist"><PremiumGuard><DemandPrediction /></PremiumGuard></PrivateRoute>} />
      <Route path="/payments"       element={<PrivateRoute role="pharmacist"><PremiumGuard><Payments /></PremiumGuard></PrivateRoute>} />
      <Route path="/notifications"  element={<PrivateRoute role="pharmacist"><PremiumGuard><Notifications /></PremiumGuard></PrivateRoute>} />

      {/* Admin Routes */}
      <Route path="/admin"            element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/licenses"   element={<PrivateRoute role="admin"><LicenseApprovals /></PrivateRoute>} />
      <Route path="/admin/medicines"  element={<PrivateRoute role="admin"><MedicineApprovals /></PrivateRoute>} />
      <Route path="/admin/deliveries" element={<PrivateRoute role="admin"><DeliveryTracking /></PrivateRoute>} />
      <Route path="/admin/sales"      element={<PrivateRoute role="admin"><GlobalSales /></PrivateRoute>} />
      <Route path="/admin/premium"    element={<PrivateRoute role="admin"><PremiumManagement /></PrivateRoute>} />

      <Route path="*" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}