import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { injectStyles } from '../../components/Styles';

const TITLES = {
  '/admin/dashboard':      'Dashboard',
  '/admin/bookings':       'Service Bookings',
  '/admin/customers':      'Customers',
  '/admin/create-invoice': 'Create Invoice',
  '/admin/invoices':       'All Invoices',
};

export default function AdminLayout() {
  const location = useLocation();
  useEffect(() => { injectStyles(); }, []);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-title">{TITLES[location.pathname] || 'AutoServ Admin'}</div>
        </div>
        <div className="page">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
