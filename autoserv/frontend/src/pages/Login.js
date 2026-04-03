import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const S = {
  page:   { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20, background:'#0f172a' },
  wrap:   { width:'100%', maxWidth:420 },
  logoBox:{ textAlign:'center', marginBottom:32 },
  icon:   { width:64, height:64, background:'linear-gradient(135deg,#2563eb,#1d4ed8)', borderRadius:18, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, margin:'0 auto 14px', boxShadow:'0 8px 24px rgba(37,99,235,.4)' },
  h1:     { fontSize:24, fontWeight:800, color:'#f1f5f9', letterSpacing:'-0.5px' },
  sub:    { fontSize:12, color:'#64748b', textTransform:'uppercase', letterSpacing:1, marginTop:4 },
  card:   { background:'#1e293b', border:'1px solid #334155', borderRadius:16, padding:'36px 32px', boxShadow:'0 20px 40px rgba(0,0,0,.4)' },
  h2:     { fontSize:20, fontWeight:700, color:'#f1f5f9', marginBottom:4 },
  desc:   { fontSize:13, color:'#64748b', marginBottom:28 },
  field:  { marginBottom:18 },
  lbl:    { display:'block', fontSize:11, fontWeight:600, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'.6px', marginBottom:7 },
  inp:    { width:'100%', background:'#0f172a', border:'1.5px solid #334155', borderRadius:10, padding:'11px 14px', color:'#f1f5f9', fontSize:14, fontFamily:'inherit', outline:'none' },
  btn:    { width:'100%', padding:12, background:'linear-gradient(135deg,#2563eb,#1d4ed8)', color:'#fff', border:'none', borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit', marginTop:4 },
  sw:     { textAlign:'center', marginTop:20, fontSize:13, color:'#64748b' },
  demo:   { background:'#0f172a', border:'1px solid #334155', borderRadius:8, padding:'12px 14px', marginTop:16, fontSize:12, color:'#64748b', lineHeight:1.8 },
};

export default function Login() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [busy,     setBusy]     = useState(false);
  const { login, user }         = useAuth();
  const navigate                = useNavigate();

  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please enter email and password'); return; }
    setBusy(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.name}!`);
      navigate(u.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setBusy(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.wrap}>
        <div style={S.logoBox}>
          <div style={S.icon}>🔧</div>
          <div style={S.h1}>AutoServ</div>
          <div style={S.sub}>Vehicle Service Management</div>
        </div>
        <div style={S.card}>
          <div style={S.h2}>Welcome back</div>
          <div style={S.desc}>Sign in to your account to continue</div>
          <form onSubmit={handleSubmit}>
            <div style={S.field}>
              <label style={S.lbl}>Email Address</label>
              <input style={S.inp} type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div style={S.field}>
              <label style={S.lbl}>Password</label>
              <input style={S.inp} type="password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
            </div>
            <button style={S.btn} type="submit" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
          <div style={S.sw}>New customer? <Link to="/register" style={{ color:'#3b82f6', fontWeight:600 }}>Register here</Link></div>
          <div style={S.demo}>
            <strong style={{ color:'#34d399' }}>Default Admin:</strong> admin@autoserv.com / admin123<br />
            <strong style={{ color:'#94a3b8' }}>Customer:</strong> Use the Register page to create an account.
          </div>
        </div>
      </div>
    </div>
  );
}
