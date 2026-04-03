import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { StatusBadge, PayBadge } from '../../components/Badge';
import { fmtDate, fmtCurrency } from '../../utils/helpers';

export default function CustomerDashboard() {
  const [bookings, setBookings] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      axios.get('/api/bookings/my'),
      axios.get('/api/invoices/my'),
    ]).then(([br, ir]) => {
      setBookings(br.data.bookings || []);
      setInvoices(ir.data.invoices || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard…</div>;

  const active    = bookings.filter(b => b.status !== 'Delivered').length;
  const delivered = bookings.filter(b => b.status === 'Delivered').length;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-box c1"><div className="stat-lbl">Total Bookings</div><div className="stat-val">{bookings.length}</div></div>
        <div className="stat-box c2"><div className="stat-lbl">In Progress</div><div className="stat-val">{active}</div></div>
        <div className="stat-box c3"><div className="stat-lbl">Delivered</div><div className="stat-val">{delivered}</div></div>
      </div>

      <div className="split2">
        <div className="card">
          <div className="card-title">
            Recent Bookings
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/customer/my-bookings')}>View all →</button>
          </div>
          {!bookings.length
            ? <div className="empty"><div className="ei">📋</div>No bookings yet</div>
            : bookings.slice(0, 4).map(b => (
              <div key={b._id} style={{ padding:'10px 0', borderBottom:'1px solid #334155', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:'#f1f5f9' }}>{b.vehicleBrand} {b.vehicleModel}</div>
                  <div style={{ fontSize:12, color:'#64748b', marginTop:2 }}>{b.vehicleNumber} · {b.serviceType}</div>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))
          }
        </div>

        <div className="card">
          <div className="card-title">
            Recent Invoices
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/customer/my-invoices')}>View all →</button>
          </div>
          {!invoices.length
            ? <div className="empty"><div className="ei">🧾</div>No invoices yet</div>
            : invoices.slice(0, 4).map(inv => (
              <div key={inv._id} style={{ padding:'10px 0', borderBottom:'1px solid #334155', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:'#f1f5f9' }}>{inv.invoiceNumber}</div>
                  <div style={{ fontSize:12, color:'#64748b', marginTop:2 }}>{fmtDate(inv.invoiceDate)}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:13, fontWeight:700, color:'#f1f5f9' }}>{fmtCurrency(inv.grandTotal)}</div>
                  <PayBadge status={inv.paymentStatus} />
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </>
  );
}
