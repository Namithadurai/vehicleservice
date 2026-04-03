import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/Modal';
import { StatusBadge, Badge } from '../../components/Badge';
import { fmtDate, fmtDateTime, STATUS_STEPS } from '../../utils/helpers';

const STATUS_OPTIONS = ['Booking Received','Under Inspection','Work In Progress','Quality Check','Ready for Delivery','Delivered'];

export default function AllBookings() {
  const [bookings,  setBookings]  = useState([]);
  const [filtered,  setFiltered]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [statusF,   setStatusF]   = useState('');
  const [search,    setSearch]    = useState('');
  const [detail,    setDetail]    = useState(null);
  const [statusBk,  setStatusBk]  = useState(null);   // booking being updated
  const [newStatus, setNewStatus] = useState('');
  const [note,      setNote]      = useState('');
  const [saving,    setSaving]    = useState(false);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await axios.get('/api/bookings/all'); setBookings(r.data.bookings || []); }
    catch (e) { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    let list = bookings;
    if (statusF) list = list.filter(b => b.status === statusF);
    if (search)  list = list.filter(b =>
      (b.customerName + b.vehicleBrand + b.vehicleModel + b.vehicleNumber + b.serviceType).toLowerCase().includes(search.toLowerCase()));
    setFiltered(list);
  }, [bookings, statusF, search]);

  const openStatus = (bk) => { setStatusBk(bk); setNewStatus(bk.status); setNote(''); };

  const saveStatus = async () => {
    if (!newStatus) { toast.error('Select a status'); return; }
    setSaving(true);
    try {
      await axios.put(`/api/bookings/${statusBk._id}/status`, { status: newStatus, note });
      toast.success('Status updated!');
      setStatusBk(null);
      load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const viewDetail = async (id) => {
    const r = await axios.get(`/api/bookings/${id}`);
    setDetail(r.data.booking);
  };

  if (loading) return <div className="loading">Loading bookings…</div>;

  return (
    <>
      <div className="card">
        <div className="card-title">All Service Bookings</div>
        <div className="filter-bar">
          <select value={statusF} onChange={e => setStatusF(e.target.value)}>
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
          </select>
          <input
            placeholder="🔍  Search customer / vehicle / reg. no."
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ minWidth:280 }}
          />
        </div>

        {!filtered.length
          ? <div className="empty"><div className="ei">📋</div>No bookings found</div>
          : (
            <div className="tbl-wrap">
              <table>
                <thead><tr>
                  <th>Date</th><th>Customer</th><th>Vehicle</th><th>Reg. No.</th>
                  <th>Service</th><th>Status</th><th>Invoiced</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {filtered.map(b => (
                    <tr key={b._id}>
                      <td style={{ color:'#64748b', whiteSpace:'nowrap' }}>{fmtDate(b.createdAt)}</td>
                      <td>
                        <strong style={{ color:'#f1f5f9' }}>{b.customerName}</strong>
                        <br /><small style={{ color:'#64748b' }}>{b.customerPhone}</small>
                      </td>
                      <td>
                        <strong style={{ color:'#f1f5f9' }}>{b.vehicleBrand} {b.vehicleModel}</strong>
                        <br /><small style={{ color:'#64748b' }}>{b.vehicleType}</small>
                      </td>
                      <td style={{ fontWeight:700, color:'#60a5fa' }}>{b.vehicleNumber}</td>
                      <td style={{ color:'#94a3b8', fontSize:12 }}>{b.serviceType}</td>
                      <td><StatusBadge status={b.status} /></td>
                      <td><Badge label={b.invoiced ? 'Yes' : 'No'} color={b.invoiced ? 'green' : 'gray'} /></td>
                      <td>
                        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => viewDetail(b._id)}>👁️ View</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => openStatus(b)}>📍 Status</button>
                          <button className="btn btn-ghost btn-sm danger" onClick={() => navigate('/admin/create-invoice', { state: { bookingId: b._id } })}>🧾 Invoice</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>

      {/* Booking Detail */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title="Booking Details" maxWidth={580}>
        {detail && (
          <>
            <div className="f-grid2" style={{ marginBottom:16 }}>
              <div>
                <div className="sec-head">Customer</div>
                <div style={{ fontSize:14, fontWeight:700, color:'#f1f5f9' }}>{detail.customerName}</div>
                <div style={{ fontSize:13, color:'#64748b', marginTop:3 }}>{detail.customerPhone}</div>
                <div style={{ fontSize:13, color:'#64748b' }}>{detail.customerAddress}</div>
              </div>
              <div>
                <div className="sec-head">Vehicle</div>
                <div style={{ fontSize:14, fontWeight:700, color:'#f1f5f9' }}>{detail.vehicleBrand} {detail.vehicleModel}</div>
                <div style={{ fontSize:13, color:'#64748b' }}>{detail.vehicleType} · <strong style={{ color:'#60a5fa' }}>{detail.vehicleNumber}</strong></div>
                {detail.vehicleYear && <div style={{ fontSize:13, color:'#64748b' }}>Year: {detail.vehicleYear}</div>}
                {detail.kmReading   && <div style={{ fontSize:13, color:'#64748b' }}>KM: {detail.kmReading}</div>}
              </div>
            </div>
            <div className="divider" />
            <div className="sec-head">Service &amp; Description</div>
            <div style={{ fontWeight:600, color:'#fbbf24', marginBottom:8 }}>{detail.serviceType}</div>
            <div style={{ fontSize:13, color:'#94a3b8', lineHeight:1.7, background:'#0f172a', padding:13, borderRadius:8, border:'1px solid #334155' }}>{detail.serviceDescription}</div>
            <div className="divider" />
            <div className="sec-head">Status Timeline</div>
            {(detail.statusHistory || []).map((h, i) => (
              <div key={i} style={{ display:'flex', gap:12, marginBottom:12, paddingBottom:12, borderBottom:'1px solid #334155' }}>
                <div style={{ width:10, height:10, borderRadius:'50%', background:'#3b82f6', marginTop:5, flexShrink:0 }} />
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:'#60a5fa' }}>{h.status}</div>
                  {h.note && <div style={{ fontSize:12, color:'#94a3b8', marginTop:3 }}>{h.note}</div>}
                  <div style={{ fontSize:11, color:'#475569', marginTop:3 }}>{fmtDateTime(h.updatedAt)}</div>
                </div>
              </div>
            ))}
          </>
        )}
      </Modal>

      {/* Status Update */}
      <Modal open={!!statusBk} onClose={() => setStatusBk(null)} title="Update Service Status" maxWidth={460}>
        {statusBk && (
          <>
            <div style={{ padding:'12px 16px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, marginBottom:18 }}>
              <div style={{ fontSize:14, fontWeight:700, color:'#f1f5f9' }}>{statusBk.vehicleBrand} {statusBk.vehicleModel} ({statusBk.vehicleNumber})</div>
              <div style={{ fontSize:12, color:'#64748b', marginTop:3 }}>{statusBk.customerName}</div>
            </div>
            <div className="fg">
              <label>New Status <span className="req">*</span></label>
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="fg">
              <label>Note to Customer</label>
              <textarea rows={3} placeholder="e.g. Your vehicle inspection is complete…" value={note} onChange={e => setNote(e.target.value)} />
            </div>
            <button className="btn btn-red btn-full" onClick={saveStatus} disabled={saving}>
              {saving ? 'Saving…' : '💾 Update Status'}
            </button>
          </>
        )}
      </Modal>
    </>
  );
}
