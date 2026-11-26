import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import NewBill from './pages/NewBill';
import Bills from './pages/Bills';
import BillDetails from './pages/BillDetails';
import Dashboard from './pages/Dashboard';
import { useAuth } from './context/AuthContext';

// Layout wrapper including the application navigation header
const AppLayout = ({ children }) => {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  );
};

// Determines destination route based on logged-in user role: Admin -> /dashboard, Staff -> /new-bill
const RootRedirect = () => {
  const { user, token, loading } = useAuth();
  if (loading) return <div className="loading-container">Verifying session...</div>;
  if (!token || !user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/dashboard' : '/new-bill'} replace />;
};

// Root Application routing tree configuring public auth and protected feature views
const App = () => {
  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Only Protected Routes */}
      <Route element={<ProtectedRoute adminOnly={true} />}>
        <Route
          path="/dashboard"
          element={
            <AppLayout>
              <Dashboard />
            </AppLayout>
          }
        />
      </Route>

      {/* Protected Routes (Admin or Staff) */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/products"
          element={
            <AppLayout>
              <Products />
            </AppLayout>
          }
        />
        <Route
          path="/new-bill"
          element={
            <AppLayout>
              <NewBill />
            </AppLayout>
          }
        />
        <Route
          path="/bills"
          element={
            <AppLayout>
              <Bills />
            </AppLayout>
          }
        />
        <Route
          path="/bills/:id"
          element={
            <AppLayout>
              <BillDetails />
            </AppLayout>
          }
        />
      </Route>

      {/* Default and Fallback Redirects */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
};

export default App;
