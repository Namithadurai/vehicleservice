import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login    from './pages/Login';
import Register from './pages/Register';

import CustomerLayout   from './pages/customer/CustomerLayout';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import BookService      from './pages/customer/BookService';
import MyBookings       from './pages/customer/MyBookings';
import MyInvoices       from './pages/customer/MyInvoices';

import AdminLayout      from './pages/admin/AdminLayout';
import AdminDashboard   from './pages/admin/AdminDashboard';
import AllBookings      from './pages/admin/AllBookings';
import Customers        from './pages/admin/Customers';
import CreateInvoice    from './pages/admin/CreateInvoice';
import AllInvoices      from './pages/admin/AllInvoices';

// Route guards
const RequireAuth = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const RequireAdmin = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/customer/dashboard" replace />;
  return children;
};

const RequireCustomer = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return children;
};

const RootRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return user.role === 'admin'
    ? <Navigate to="/admin/dashboard" replace />
    : <Navigate to="/customer/dashboard" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/"        element={<RootRedirect />} />
      <Route path="/login"   element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Customer */}
      <Route path="/customer" element={<RequireCustomer><CustomerLayout /></RequireCustomer>}>
        <Route index                 element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"      element={<CustomerDashboard />} />
        <Route path="book-service"   element={<BookService />} />
        <Route path="my-bookings"    element={<MyBookings />} />
        <Route path="my-invoices"    element={<MyInvoices />} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index                 element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"      element={<AdminDashboard />} />
        <Route path="bookings"       element={<AllBookings />} />
        <Route path="customers"      element={<Customers />} />
        <Route path="create-invoice" element={<CreateInvoice />} />
        <Route path="invoices"       element={<AllInvoices />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', fontSize: '13px' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
