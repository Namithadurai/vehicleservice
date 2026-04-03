/* Inject global shared styles once */
const css = `
  /* ── Layout ── */
  .app-shell { display: flex; min-height: 100vh; }
  .main-content { margin-left: 240px; flex: 1; display: flex; flex-direction: column; min-height: 100vh; }

  /* ── Sidebar ── */
  .sidebar { position: fixed; top:0; left:0; bottom:0; width:240px; background:#1e293b; border-right:1px solid #334155; display:flex; flex-direction:column; z-index:200; }
  .sb-brand { padding:20px; border-bottom:1px solid #334155; display:flex; align-items:center; gap:12px; }
  .sb-icon { width:42px; height:42px; border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }
  .sb-icon.admin  { background: linear-gradient(135deg,#dc2626,#b91c1c); }
  .sb-icon.customer { background: linear-gradient(135deg,#2563eb,#1d4ed8); }
  .sb-name { font-size:16px; font-weight:800; color:#f1f5f9; }
  .sb-role { font-size:11px; text-transform:uppercase; letter-spacing:.6px; font-weight:700; }
  .sb-role.admin    { color:#ef4444; }
  .sb-role.customer { color:#3b82f6; }
  .sb-nav { padding:10px 0; flex:1; overflow-y:auto; }
  .nav-item { display:flex; align-items:center; gap:11px; padding:11px 20px; color:#94a3b8; font-size:13px; font-weight:500; cursor:pointer; border-left:3px solid transparent; transition:all .15s; text-decoration:none; user-select:none; }
  .nav-item:hover { color:#e2e8f0; background:rgba(255,255,255,.04); }
  .nav-item.active { font-weight:600; }
  .nav-item.active.admin    { color:#fca5a5; border-left-color:#ef4444; background:rgba(239,68,68,.08); }
  .nav-item.active.customer { color:#93c5fd; border-left-color:#3b82f6; background:rgba(59,130,246,.08); }
  .nav-item .ni { font-size:17px; width:22px; text-align:center; flex-shrink:0; }
  .sb-footer { padding:16px 20px; border-top:1px solid #334155; }
  .user-row { display:flex; align-items:center; gap:10px; margin-bottom:12px; }
  .avatar { width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:14px; color:#fff; flex-shrink:0; }
  .avatar.admin    { background:linear-gradient(135deg,#dc2626,#b91c1c); }
  .avatar.customer { background:linear-gradient(135deg,#2563eb,#1d4ed8); }
  .user-name { font-size:13px; font-weight:600; color:#f1f5f9; }
  .user-role { font-size:11px; text-transform:uppercase; letter-spacing:.4px; font-weight:600; }
  .user-role.admin    { color:#ef4444; }
  .user-role.customer { color:#3b82f6; }

  /* ── Topbar ── */
  .topbar { background:#1e293b; border-bottom:1px solid #334155; padding:0 28px; height:58px; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; z-index:100; }
  .topbar-title { font-size:17px; font-weight:700; color:#f1f5f9; }

  /* ── Page ── */
  .page { padding:28px; flex:1; }

  /* ── Stats ── */
  .stats-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:16px; margin-bottom:24px; }
  .stat-box { background:#1e293b; border:1px solid #334155; border-radius:12px; padding:20px; position:relative; overflow:hidden; }
  .stat-box::before { content:''; position:absolute; top:0; left:0; right:0; height:3px; border-radius:12px 12px 0 0; }
  .stat-box.c1::before{background:#3b82f6} .stat-box.c2::before{background:#f59e0b} .stat-box.c3::before{background:#10b981} .stat-box.c4::before{background:#ef4444}
  .stat-lbl { font-size:11px; color:#64748b; text-transform:uppercase; letter-spacing:.5px; font-weight:600; margin-bottom:8px; }
  .stat-val { font-size:28px; font-weight:800; color:#f1f5f9; line-height:1; }

  /* ── Card ── */
  .card { background:#1e293b; border:1px solid #334155; border-radius:12px; padding:24px; margin-bottom:20px; }
  .card-title { font-size:13px; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:.6px; margin-bottom:20px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; }

  /* ── Buttons ── */
  .btn { display:inline-flex; align-items:center; gap:7px; border:none; border-radius:9px; font-size:13px; font-weight:700; cursor:pointer; font-family:inherit; transition:opacity .2s; letter-spacing:.2px; padding:10px 20px; }
  .btn:hover { opacity:.88; } .btn:disabled { opacity:.45; cursor:not-allowed; }
  .btn-red    { background:linear-gradient(135deg,#dc2626,#b91c1c); color:#fff; }
  .btn-blue   { background:linear-gradient(135deg,#2563eb,#1d4ed8); color:#fff; }
  .btn-green  { background:linear-gradient(135deg,#16a34a,#15803d); color:#fff; }
  .btn-ghost  { background:transparent; border:1px solid #334155; color:#94a3b8; padding:7px 14px; font-size:12px; font-weight:500; }
  .btn-ghost:hover { border-color:#3b82f6; color:#60a5fa; opacity:1; }
  .btn-ghost.danger:hover { border-color:#ef4444; color:#f87171; opacity:1; }
  .btn-sm { padding:6px 12px; font-size:12px; }
  .btn-full { width:100%; justify-content:center; padding:12px; }

  /* ── Form ── */
  .sec-head { font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:.6px; padding-bottom:8px; border-bottom:1px solid #334155; margin-bottom:14px; }
  .fg { margin-bottom:16px; }
  .fg label { display:block; font-size:11px; font-weight:600; color:#94a3b8; text-transform:uppercase; letter-spacing:.5px; margin-bottom:7px; }
  .fg input, .fg select, .fg textarea { width:100%; background:#0f172a; border:1.5px solid #334155; border-radius:8px; padding:10px 13px; color:#e2e8f0; font-size:14px; font-family:inherit; outline:none; transition:border-color .2s,box-shadow .2s; }
  .fg input:focus, .fg select:focus, .fg textarea:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,.12); }
  .fg input::placeholder, .fg textarea::placeholder { color:#475569; }
  .fg input[readonly] { background:#0c1a2e; color:#64748b; cursor:default; }
  .fg input[readonly]:focus { border-color:#334155; box-shadow:none; }
  .fg select option { background:#1e293b; }
  .fg textarea { resize:vertical; }
  .req { color:#ef4444; margin-left:2px; }
  .f-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  .f-grid3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:14px; }
  .f-grid4 { display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:12px; }

  /* ── Table ── */
  .tbl-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  thead th { padding:10px 14px; text-align:left; font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:.5px; border-bottom:1px solid #334155; white-space:nowrap; }
  tbody td { padding:12px 14px; border-bottom:1px solid rgba(51,65,85,.45); color:#e2e8f0; vertical-align:middle; }
  tbody tr:last-child td { border-bottom:none; }
  tbody tr:hover td { background:rgba(51,65,85,.22); }

  /* ── Badges ── */
  .badge { display:inline-block; padding:3px 10px; border-radius:20px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.3px; white-space:nowrap; }
  .badge-blue   { background:rgba(59,130,246,.15);  color:#60a5fa; border:1px solid rgba(59,130,246,.3); }
  .badge-amber  { background:rgba(245,158,11,.15);  color:#fbbf24; border:1px solid rgba(245,158,11,.3); }
  .badge-green  { background:rgba(16,185,129,.15);  color:#34d399; border:1px solid rgba(16,185,129,.3); }
  .badge-red    { background:rgba(239,68,68,.15);   color:#f87171; border:1px solid rgba(239,68,68,.3); }
  .badge-purple { background:rgba(139,92,246,.15);  color:#a78bfa; border:1px solid rgba(139,92,246,.3); }
  .badge-gray   { background:rgba(100,116,139,.15); color:#94a3b8; border:1px solid rgba(100,116,139,.3); }

  /* ── Alert ── */
  .alert { border-radius:8px; padding:11px 16px; font-size:13px; margin-bottom:18px; font-weight:500; }
  .alert-ok  { background:rgba(16,185,129,.1); border:1px solid rgba(16,185,129,.3); color:#34d399; }
  .alert-err { background:rgba(239,68,68,.1);  border:1px solid rgba(239,68,68,.3);  color:#f87171; }

  /* ── Modal overlay ── */
  .modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,.75); z-index:500; display:flex; align-items:center; justify-content:center; padding:20px; }
  .modal-box { background:#1e293b; border:1px solid #334155; border-radius:16px; width:100%; max-height:93vh; overflow-y:auto; box-shadow:0 24px 60px rgba(0,0,0,.6); }
  .modal-head { padding:18px 24px; border-bottom:1px solid #334155; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:#1e293b; z-index:10; }
  .modal-head h3 { font-size:16px; font-weight:700; color:#f1f5f9; }
  .modal-body { padding:24px; }
  .btn-close { background:none; border:none; color:#64748b; font-size:22px; line-height:1; cursor:pointer; padding:2px 6px; border-radius:6px; }
  .btn-close:hover { color:#f87171; background:rgba(239,68,68,.1); }

  /* ── Timeline ── */
  .tl { padding:4px 0; }
  .tl-item { display:flex; gap:14px; padding-bottom:22px; position:relative; }
  .tl-item:not(:last-child)::before { content:''; position:absolute; left:15px; top:34px; bottom:0; width:2px; background:#334155; }
  .tl-dot { width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:14px; flex-shrink:0; border:2px solid transparent; }
  .tl-dot.done    { background:#10b981; border-color:#10b981; color:#fff; }
  .tl-dot.current { background:#2563eb; border-color:#2563eb; color:#fff; box-shadow:0 0 0 5px rgba(37,99,235,.2); }
  .tl-dot.pending { background:#1e293b; border-color:#334155; color:#475569; }
  .tl-title { font-size:13px; font-weight:700; line-height:1; margin-bottom:4px; }
  .tl-note  { font-size:12px; color:#94a3b8; line-height:1.5; }
  .tl-time  { font-size:11px; color:#475569; margin-top:4px; }

  /* ── Filter bar ── */
  .filter-bar { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:20px; }
  .filter-bar input, .filter-bar select { background:#1e293b; border:1.5px solid #334155; border-radius:8px; padding:9px 13px; color:#e2e8f0; font-size:13px; font-family:inherit; outline:none; transition:border-color .2s; }
  .filter-bar input:focus, .filter-bar select:focus { border-color:#3b82f6; }
  .filter-bar label { font-size:12px; color:#64748b; font-weight:600; white-space:nowrap; }

  /* ── Spare parts row ── */
  .spare-grid { display:grid; grid-template-columns:2.2fr 1fr 0.7fr 1.1fr 1.1fr 36px; gap:8px; align-items:end; padding:12px; background:#0c1a2e; border:1px solid #334155; border-radius:8px; margin-bottom:8px; }
  .spare-grid .fg { margin-bottom:0; }

  /* ── Misc ── */
  .divider { border:none; border-top:1px solid #334155; margin:20px 0; }
  .split2 { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
  .empty { text-align:center; padding:52px 20px; color:#475569; }
  .empty .ei { font-size:38px; margin-bottom:10px; }
  .loading { text-align:center; padding:40px; color:#475569; font-size:13px; }
  .summary-strip { display:flex; gap:14px; flex-wrap:wrap; margin-bottom:18px; }
  .summary-chip { background:#0f172a; border:1px solid #334155; border-radius:8px; padding:13px 18px; }
  .summary-chip .sc-lbl { font-size:11px; color:#64748b; text-transform:uppercase; font-weight:700; margin-bottom:4px; }
  .summary-chip .sc-val { font-size:20px; font-weight:800; }
  @media (max-width:768px) {
    .main-content { margin-left:0; }
    .sidebar { display:none; }
    .f-grid2, .f-grid3, .f-grid4, .split2 { grid-template-columns:1fr; }
    .spare-grid { grid-template-columns:1fr 1fr; }
  }
`;

let injected = false;
export function injectStyles() {
  if (injected) return;
  injected = true;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
}

export default injectStyles;
