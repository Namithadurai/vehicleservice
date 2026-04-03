import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { fmtDate } from '../../utils/helpers';

export default function Customers() {
  const [all,      setAll]      = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search,   setSearch]   = useState('');
  const [loading,  setLoading]  = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/bookings/customers')
      .then(r => { setAll(r.data.customers || []); setFiltered(r.data.customers || []); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!search.trim()) { setFiltered(all); return; }
    const kw = search.toLowerCase();
    setFiltered(all.filter(c => (c.name + c.email + (c.phone||'')).toLowerCase().includes(kw)));
  }, [search, all]);

  if (loading) return <div className="loading">Loading customers…</div>;

  return (
    <div className="card">
      <div className="card-title">Registered Customers</div>
      <div className="filter-bar">
        <input
          placeholder="🔍  Search by name, email or phone…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ minWidth:300 }}
        />
      </div>

      {!filtered.length
        ? <div className="empty"><div className="ei">👥</div>No customers found</div>
        : (
          <div className="tbl-wrap">
            <table>
              <thead><tr>
                <th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Joined</th><th>Action</th>
              </tr></thead>
              <tbody>
                {filtered.map((c, i) => (
                  <tr key={c._id}>
                    <td style={{ color:'#64748b' }}>{i + 1}</td>
                    <td style={{ fontWeight:600, color:'#f1f5f9' }}>{c.name}</td>
                    <td style={{ color:'#94a3b8' }}>{c.email}</td>
                    <td style={{ color:'#94a3b8' }}>{c.phone || '—'}</td>
                    <td style={{ color:'#94a3b8', fontSize:12, maxWidth:180 }}>{c.address || '—'}</td>
                    <td style={{ color:'#64748b', whiteSpace:'nowrap' }}>{fmtDate(c.createdAt)}</td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm danger"
                        onClick={() => navigate('/admin/create-invoice', { state: { customerId: c._id } })}
                      >
                        🧾 Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
    </div>
  );
}
