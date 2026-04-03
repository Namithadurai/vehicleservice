import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/Modal';
import { StatusBadge } from '../../components/Badge';
import { fmtDate, fmtDateTime, STATUS_STEPS, STATUS_ICONS } from '../../utils/helpers';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/bookings/my')
      .then(r => setBookings(r.data.bookings || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openTrack = async (id) => {
    try {
      const r = await axios.get(`/api/bookings/${id}`);
      setSelected(r.data.booking);
    } catch(e) { console.error(e); }
  };

  if (loading) return <div className="loading">Loading bookings…</div>;

  return (
    <>
      <div className="card">
        <div className="card-title">
          My Service Bookings
          <button className="btn btn-blue btn-sm" onClick={() => navigate('/customer/book-service')}>+ New Booking</button>
        </div>

        {!bookings.length
          ? <div className="empty"><div className="ei">📋</div>No bookings yet. <button className="btn btn-ghost" style={{ marginLeft:8 }} onClick={() => navigate('/customer/book-service')}>Book a service</button></div>
          : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th><th>Vehicle</th><th>Reg. No.</th>
                    <th>Service Type</th><th>Description</th><th>Status</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b._id}>
                      <td style={{ color:'#64748b', whiteSpace:'nowrap' }}>{fmtDate(b.createdAt)}</td>
                      <td>
                        <strong style={{ color:'#f1f5f9' }}>{b.vehicleBrand} {b.vehicleModel}</strong>
                        <br /><small style={{ color:'#64748b' }}>{b.vehicleType}</small>
                      </td>
                      <td style={{ fontWeight:700, color:'#60a5fa' }}>{b.vehicleNumber}</td>
                      <td style={{ color:'#94a3b8' }}>{b.serviceType}</td>
                      <td style={{ maxWidth:180, fontSize:12, color:'#94a3b8' }}>
                        {(b.serviceDescription || '').slice(0, 70)}{(b.serviceDescription || '').length > 70 ? '…' : ''}
                      </td>
                      <td><StatusBadge status={b.status} /></td>
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => openTrack(b._id)}>📍 Track</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>

      {/* Status Track Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Status — ${selected?.vehicleNumber || ''}`}
        maxWidth={520}
      >
        {selected && (
          <>
            <div style={{ padding:'12px 16px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, marginBottom:18 }}>
              <div style={{ fontSize:14, fontWeight:700, color:'#f1f5f9' }}>{selected.vehicleBrand} {selected.vehicleModel} ({selected.vehicleType})</div>
              <div style={{ fontSize:12, color:'#64748b', marginTop:3 }}>{selected.serviceType}</div>
            </div>

            <div className="tl">
              {STATUS_STEPS.map((step, i) => {
                const currIdx = STATUS_STEPS.indexOf(selected.status);
                const cls     = i < currIdx ? 'done' : i === currIdx ? 'current' : 'pending';
                const his     = (selected.statusHistory || []).slice().reverse().find(h => h.status === step);
                const clr     = cls === 'current' ? '#60a5fa' : cls === 'done' ? '#34d399' : '#475569';
                return (
                  <div key={step} className="tl-item">
                    <div className={`tl-dot ${cls}`}>{STATUS_ICONS[i]}</div>
                    <div>
                      <div className="tl-title" style={{ color: clr }}>{step}</div>
                      {his?.note      && <div className="tl-note">{his.note}</div>}
                      {his?.updatedAt && <div className="tl-time">{fmtDateTime(his.updatedAt)}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
