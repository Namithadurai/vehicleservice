import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const S = {
  page: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:24, background:'#0f172a' },
  wrap: { width:'100%', maxWidth:460 },
  logoBox: { textAlign:'center', marginBottom:28 },
  icon: { width:60, height:60, background:'linear-gradient(135deg,#10b981,#059669)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, margin:'0 auto 12px', boxShadow:'0 8px 24px rgba(16,185,129,.35)' },
  h1:  { fontSize:22, fontWeight:800, color:'#f1f5f9' },
  sub: { fontSize:12, color:'#64748b', textTransform:'uppercase', letterSpacing:1, marginTop:4 },
  card:{ background:'#1e293b', border:'1px solid #334155', borderRadius:16, padding:32, boxShadow:'0 20px 40px rgba(0,0,0,.4)' },
  h2:  { fontSize:19, fontWeight:700, color:'#f1f5f9', marginBottom:4 },
  desc:{ fontSize:13, color:'#64748b', marginBottom:24 },
  lbl: { display:'block', fontSize:11, fontWeight:600, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'.6px', marginBottom:7 },
  inp: { width:'100%', background:'#0f172a', border:'1.5px solid #334155', borderRadius:8, padding:'10px 13px', color:'#f1f5f9', fontSize:14, fontFamily:'inherit', outline:'none' },
  ta:  { width:'100%', background:'#0f172a', border:'1.5px solid #334155', borderRadius:8, padding:'10px 13px', color:'#f1f5f9', fontSize:14, fontFamily:'inherit', outline:'none', resize:'vertical', minHeight:72 },
  row2:{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 },
  fg:  { marginBottom:16 },
  btn: { width:'100%', padding:12, background:'linear-gradient(135deg,#10b981,#059669)', color:'#fff', border:'none', borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit', marginTop:4 },
  sw:  { textAlign:'center', marginTop:18, fontSize:13, color:'#64748b' },
};

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', phone:'', address:'', password:'' });
  const [busy, setBusy] = useState(false);
  const { register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard', { replace: true });
  }, [user, navigate]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.password) { toast.error('Name, email, phone and password are required'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setBusy(true);
    try {
      const u = await register(form);
      toast.success(`Account created! Welcome, ${u.name}`);
      navigate('/customer/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setBusy(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.wrap}>
        <div style={S.logoBox}>
          <div style={S.icon}>🚗</div>
          <div style={S.h1}>AutoServ</div>
          <div style={S.sub}>Vehicle Service Management</div>
        </div>
        <div style={S.card}>
          <div style={S.h2}>Create Account</div>
          <div style={S.desc}>Register to book your vehicle service</div>
          <form onSubmit={handleSubmit}>
            <div style={S.fg}><label style={S.lbl}>Full Name *</label><input style={S.inp} placeholder="Your full name" value={form.name} onChange={set('name')} /></div>
            <div style={S.row2}>
              <div style={S.fg}><label style={S.lbl}>Email *</label><input style={S.inp} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} /></div>
              <div style={S.fg}><label style={S.lbl}>Phone *</label><input style={S.inp} type="tel" placeholder="9876543210" value={form.phone} onChange={set('phone')} /></div>
            </div>
            <div style={S.fg}><label style={S.lbl}>Address</label><textarea style={S.ta} placeholder="Your full address (optional)" value={form.address} onChange={set('address')} /></div>
            <div style={S.fg}><label style={S.lbl}>Password * <span style={{ textTransform:'none', fontWeight:400, letterSpacing:0, color:'#475569' }}>(min 6 chars)</span></label>
              <input style={S.inp} type="password" placeholder="Create a strong password" value={form.password} onChange={set('password')} />
            </div>
            <button style={S.btn} type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create Account'}</button>
          </form>
          <div style={S.sw}>Already have an account? <Link to="/login" style={{ color:'#10b981', fontWeight:600 }}>Sign in</Link></div>
        </div>
      </div>
    </div>
  );
}
