import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminLinks = [
  { to: '/admin/dashboard',      icon: '📊', label: 'Dashboard' },
  { to: '/admin/bookings',       icon: '📋', label: 'Service Bookings' },
  { to: '/admin/customers',      icon: '👥', label: 'Customers' },
  { to: '/admin/create-invoice', icon: '✏️', label: 'Create Invoice' },
  { to: '/admin/invoices',       icon: '🧾', label: 'All Invoices' },
];

const customerLinks = [
  { to: '/customer/dashboard',   icon: '🏠', label: 'Dashboard' },
  { to: '/customer/book-service',icon: '📋', label: 'Book Service' },
  { to: '/customer/my-bookings', icon: '🗂️', label: 'My Bookings' },
  { to: '/customer/my-invoices', icon: '🧾', label: 'My Invoices' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate          = useNavigate();
  const isAdmin           = user?.role === 'admin';
  const links             = isAdmin ? adminLinks : customerLinks;
  const role              = isAdmin ? 'admin' : 'customer';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="sidebar">
      <div className="sb-brand">
        <div className={`sb-icon ${role}`}>{isAdmin ? '⚙️' : '🔧'}</div>
        <div>
          <div className="sb-name">AutoServ</div>
          <div className={`sb-role ${role}`}>{isAdmin ? 'Admin Panel' : 'Customer Portal'}</div>
        </div>
      </div>

      <nav className="sb-nav">
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item${isActive ? ` active ${role}` : ''}`}
          >
            <span className="ni">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sb-footer">
        <div className="user-row">
          <div className={`avatar ${role}`}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div className="user-name">{user?.name}</div>
            <div className={`user-role ${role}`}>{isAdmin ? 'Administrator' : 'Customer'}</div>
          </div>
        </div>
        <button className="btn btn-ghost btn-full" style={{ marginTop: 0 }} onClick={handleLogout}>
          Sign Out
        </button>
      </div>
    </div>
  );
}
