import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { injectStyles } from '../../components/Styles';

const TITLES = {
  '/customer/dashboard':    'Dashboard',
  '/customer/book-service': 'Book Service',
  '/customer/my-bookings':  'My Bookings',
  '/customer/my-invoices':  'My Invoices',
};

export default function CustomerLayout() {
  const location = useLocation();
  useEffect(() => { injectStyles(); }, []);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-title">{TITLES[location.pathname] || 'AutoServ'}</div>
        </div>
        <div className="page">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
