/**
 * CRAVE — App Root
 * Routing, Auth, and Cart providers.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

// Layout
import StudentLayout from './components/layout/StudentLayout.jsx';

// Pages
import Login           from './pages/Login.jsx';
import RegisterStaff   from './pages/RegisterStaff.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import Menu            from './pages/Menu.jsx';
import FoodDetail      from './pages/FoodDetail.jsx';
import Cart            from './pages/Cart.jsx';
import OrderTracking   from './pages/OrderTracking.jsx';
import PickupPass      from './pages/PickupPass.jsx';
import AIAssistant     from './pages/AIAssistant.jsx';

// Admin Layout & Pages
import AdminLayout      from './components/admin/AdminLayout.jsx';
import AdminDashboard   from './pages/admin/AdminDashboard.jsx';
import MenuManagement   from './pages/admin/MenuManagement.jsx';
import ChefQueue        from './pages/admin/ChefQueue.jsx';

/* ProtectedRoute — redirects to login if not authenticated */
function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-base)',
      }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: 40,
            height: 40,
            border: '3px solid rgba(249,115,22,0.2)',
            borderTopColor: 'var(--accent)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} aria-hidden="true" />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Loading CRAVE...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  // Role check (auth is server-authoritative — this is just a UX guard)
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Default */}
      <Route path="/" element={<Navigate to="/student" replace />} />

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/staff/register" element={<RegisterStaff />} />

      {/* Student routes — all wrapped in StudentLayout but now public for guest ordering */}
      <Route
        path="/student"
        element={
          <StudentLayout />
        }
      >
        <Route index       element={<StudentDashboard />} />
        <Route path="menu"      element={<Menu />} />
        <Route path="menu/:itemId" element={<FoodDetail />} />
        <Route path="cart"      element={<Cart />} />
        <Route path="orders/:orderId" element={<OrderTracking />} />
        <Route path="orders/:orderId/pickup" element={<PickupPass />} />
        <Route path="assistant" element={<AIAssistant />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="menu" element={<MenuManagement />} />
        <Route path="chef" element={<ChefQueue />} />
        <Route path="orders" element={<Navigate to="/admin/chef" replace />} />
      </Route>

      {/* 404 fallback */}
      <Route path="*" element={<Navigate to="/student" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
