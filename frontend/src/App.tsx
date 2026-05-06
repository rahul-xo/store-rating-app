import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminStores from './pages/admin/AdminStores';
import AdminAddUser from './pages/admin/AdminAddUser';
import UserStores from './pages/user/UserStores';
import UpdatePassword from './pages/user/UpdatePassword';
import OwnerDashboard from './pages/owner/OwnerDashboard';

const AppContent = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">Loading...</div>;
  }

  const getHomeRedirect = () => {
    if (!isAuthenticated || !user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'NORMAL') return '/user/stores';
    if (user.role === 'STORE_OWNER') return '/owner/dashboard';
    return '/login';
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {isAuthenticated && <Navbar />}
      <main className={isAuthenticated ? "max-w-7xl mx-auto py-6 sm:px-6 lg:px-8" : ""}>
        <Routes>
          <Route path="/" element={<Navigate to={getHomeRedirect()} replace />} />
          
          <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to={getHomeRedirect()} replace />} />
          <Route path="/signup" element={!isAuthenticated ? <Signup /> : <Navigate to={getHomeRedirect()} replace />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/users/add" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminAddUser /></ProtectedRoute>} />
          <Route path="/admin/users/:id" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminUserDetail /></ProtectedRoute>} />
          <Route path="/admin/stores" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminStores /></ProtectedRoute>} />

          {/* User Routes */}
          <Route path="/user/stores" element={<ProtectedRoute allowedRoles={['NORMAL']}><UserStores /></ProtectedRoute>} />
          <Route path="/user/password" element={<ProtectedRoute allowedRoles={['NORMAL']}><UpdatePassword /></ProtectedRoute>} />

          {/* Owner Routes */}
          <Route path="/owner/dashboard" element={<ProtectedRoute allowedRoles={['STORE_OWNER']}><OwnerDashboard /></ProtectedRoute>} />
          <Route path="/owner/password" element={<ProtectedRoute allowedRoles={['STORE_OWNER']}><UpdatePassword /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

export default App;
