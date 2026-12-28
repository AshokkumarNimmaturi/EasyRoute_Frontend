import React, { Suspense, lazy, useContext, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppSidebar from './components/AppSidebar';
import { FaBars } from 'react-icons/fa';
import logo from './assets/logo.png';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'));
const DriverDashboard = lazy(() => import('./pages/DriverDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const PickupDashboard = lazy(() => import('./pages/PickupDashboard'));
const Landing = lazy(() => import('./pages/Landing'));
const Profile = lazy(() => import('./pages/Profile'));
const PricingCalculator = lazy(() => import('./pages/PricingCalculator'));
const AdminSettings = lazy(() => import('./pages/AdminSettings'));
const SupportDashboard = lazy(() => import('./pages/SupportDashboard'));
const AIChatWidget = lazy(() => import('./components/AIChatWidget'));

const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '1rem' }}>
    <div style={{ width: 36, height: 36, border: '3px solid var(--border-light)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading page...</p>
  </div>
);

// Public routes that show the global Navbar + Footer (no sidebar)
const PUBLIC_ROUTES = ['/', '/login', '/register'];

// Route guard to ensure authentication
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border-light)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading your session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Route guard to ensure correct role access
const RoleRoute = ({ children, allowedRoles }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    if (user.role === 'ROLE_ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'ROLE_DRIVER') return <Navigate to="/driver" replace />;
    if (user.role === 'ROLE_PICKUP') return <Navigate to="/pickup" replace />;
    return <Navigate to="/customer" replace />;
  }

  return children;
};

// Inner layout that conditionally shows Navbar/Footer OR sidebar
const AppLayout = () => {
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const isPublicRoute = PUBLIC_ROUTES.includes(location.pathname);
  const showSidebar = user && !isPublicRoute;
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div
      className={showSidebar && user?.role === 'ROLE_ADMIN' ? 'admin-theme' : undefined}
      style={{ display: 'flex', flexDirection: showSidebar ? 'row' : 'column', minHeight: '100vh', background: 'var(--bg-app, #f9fafb)' }}
    >
      {/* Sidebar for authenticated users */}
      {showSidebar && <AppSidebar isOpen={isMobileSidebarOpen} closeSidebar={() => setIsMobileSidebarOpen(false)} />}

      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: showSidebar ? '100vh' : 'auto', overflowY: showSidebar ? 'auto' : 'visible' }}>
        {isPublicRoute && <Navbar />}

        {showSidebar && (
          <div className="mobile-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src={logo} alt="EasyRoute Logo" style={{ width: 24, height: 24, objectFit: 'contain' }} />
              <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                EasyRoute
              </span>
            </div>
            <button 
              onClick={() => setIsMobileSidebarOpen(true)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '1.5rem', cursor: 'pointer' }}
            >
              <FaBars />
            </button>
          </div>
        )}

        <div style={{ flex: 1 }}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected dashboard routes */}
              <Route path="/customer/*" element={
                <ProtectedRoute>
                  <RoleRoute allowedRoles={['ROLE_CUSTOMER']}>
                    <CustomerDashboard />
                  </RoleRoute>
                </ProtectedRoute>
              } />

              <Route path="/driver/*" element={
                <ProtectedRoute>
                  <RoleRoute allowedRoles={['ROLE_DRIVER']}>
                    <DriverDashboard />
                  </RoleRoute>
                </ProtectedRoute>
              } />

              <Route path="/pickup/*" element={
                <ProtectedRoute>
                  <RoleRoute allowedRoles={['ROLE_PICKUP']}>
                    <PickupDashboard />
                  </RoleRoute>
                </ProtectedRoute>
              } />

              <Route path="/admin/*" element={
                <ProtectedRoute>
                  <RoleRoute allowedRoles={['ROLE_ADMIN']}>
                    <AdminDashboard />
                  </RoleRoute>
                </ProtectedRoute>
              } />
              
              <Route path="/admin-settings" element={
                <ProtectedRoute>
                  <RoleRoute allowedRoles={['ROLE_ADMIN']}>
                    <AdminSettings />
                  </RoleRoute>
                </ProtectedRoute>
              } />

              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />

              <Route path="/pricing-calculator" element={
                <ProtectedRoute>
                  <RoleRoute allowedRoles={['ROLE_CUSTOMER', 'ROLE_ADMIN']}>
                    <PricingCalculator />
                  </RoleRoute>
                </ProtectedRoute>
              } />

              <Route path="/support" element={
                <ProtectedRoute>
                  <SupportDashboard />
                </ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>

        {location.pathname === '/' && <Footer />}
      </div>
      {user && (
        <Suspense fallback={null}>
          <AIChatWidget />
        </Suspense>
      )}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout />
      </Router>
    </AuthProvider>
  );
}

export default App;
