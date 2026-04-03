import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import { PayBadge } from '../../components/Badge';
import { fmtDate, fmtCurrency } from '../../utils/helpers';
import { openInvoicePrintWindow } from '../../components/InvoicePrint';

/* Inline preview — same component reused */
function InvoicePreview({ inv }) {
  const spTotal = (inv.spareParts   || []).reduce((s, p) => s + p.amount, 0);
  const otTotal = (inv.otherCharges || []).reduce((s, o) => s + o.amount, 0);
  return (
    <div style={{ background:'#fff', color:'#111', borderRadius:8, padding:24, fontFamily:'Arial,sans-serif' }}>
      <div style={{ display:'flex', justifyContent:'space-between', paddingBottom:16, marginBottom:18, borderBottom:'3px solid #1e40af' }}>
        <div>
          <div style={{ fontSize:20, fontWeight:900, color:'#1e40af' }}>{inv.companyName}</div>
          <div style={{ fontSize:13, color:'#374151', marginTop:4, lineHeight:1.7 }}>{inv.companyAddress}</div>
          <div style={{ fontSize:13 }}>📞 {inv.companyPhone}{inv.companyEmail?` | ✉️ ${inv.companyEmail}`:''}</div>
          {inv.companyGSTIN&&<div style={{ fontSize:12, color:'#6b7280' }}>GSTIN: {inv.companyGSTIN}</div>}
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:28, fontWeight:900, color:'#1e40af', letterSpacing:2 }}>INVOICE</div>
          <div style={{ fontSize:14, fontWeight:800, marginTop:6 }}>{inv.invoiceNumber}</div>
          <div style={{ fontSize:12, color:'#6b7280' }}>Date: {fmtDate(inv.invoiceDate)}</div>
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:18 }}>
        <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#6b7280', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>Bill To</div>
          <div style={{ fontSize:15, fontWeight:700 }}>{inv.customerName}</div>
          <div style={{ fontSize:13, color:'#374151', marginTop:4, lineHeight:1.6 }}>{inv.customerAddress}</div>
          <div style={{ fontSize:13 }}>📞 {inv.customerPhone}</div>
        </div>
        <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#6b7280', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>Vehicle</div>
          <div style={{ fontSize:14, fontWeight:700 }}>{inv.vehicleBrand} {inv.vehicleModel}</div>
          <div style={{ fontSize:13 }}><strong style={{ color:'#1e40af' }}>{inv.vehicleNumber}</strong> · {inv.vehicleType}</div>
          <div style={{ fontSize:13, fontWeight:600, marginTop:4 }}>{inv.serviceType}</div>
        </div>
      </div>
      {inv.spareParts?.length>0&&(
        <div style={{ marginBottom:16 }}>
          <div style={{ fontSize:11, fontWeight:700, color:'#374151', textTransform:'uppercase', letterSpacing:1, marginBottom:7, paddingBottom:5, borderBottom:'2px solid #1e40af' }}>Spare Parts</div>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead><tr style={{ background:'#1e40af', color:'#fff' }}>
              <th style={{ padding:'8px 10px', textAlign:'left' }}>Part Name</th>
              <th style={{ padding:'8px 10px', textAlign:'left' }}>Part No.</th>
              <th style={{ padding:'8px 10px', textAlign:'center' }}>Qty</th>
              <th style={{ padding:'8px 10px', textAlign:'right' }}>Unit Price</th>
              <th style={{ padding:'8px 10px', textAlign:'right' }}>Amount</th>
            </tr></thead>
            <tbody>
              {inv.spareParts.map((p,i)=>(
                <tr key={i} style={{ background:i%2===0?'#f8fafc':'#fff' }}>
                  <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0' }}>{p.partName}</td>
                  <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', color:'#6b7280' }}>{p.partNumber||'—'}</td>
                  <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'center' }}>{p.qty}</td>
                  <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'right' }}>{fmtCurrency(p.unitPrice)}</td>
                  <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'right', fontWeight:600 }}>{fmtCurrency(p.amount)}</td>
                </tr>
              ))}
              <tr style={{ background:'#eff6ff' }}>
                <td colSpan={4} style={{ padding:'8px 10px', fontWeight:700, textAlign:'right' }}>Spare Parts Total</td>
                <td style={{ padding:'8px 10px', fontWeight:700, textAlign:'right' }}>{fmtCurrency(spTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <div style={{ marginBottom:16 }}>
        <div style={{ fontSize:11, fontWeight:700, color:'#374151', textTransform:'uppercase', letterSpacing:1, marginBottom:7, paddingBottom:5, borderBottom:'2px solid #374151' }}>Labour & Other Charges</div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead><tr style={{ background:'#374151', color:'#fff' }}>
            <th style={{ padding:'8px 10px', textAlign:'left' }}>Description</th>
            <th style={{ padding:'8px 10px', textAlign:'right' }}>Amount</th>
          </tr></thead>
          <tbody>
            <tr style={{ background:'#f8fafc' }}><td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0' }}>{inv.labourDesc||'Labour Charges'}</td><td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'right', fontWeight:600 }}>{fmtCurrency(inv.labourAmount)}</td></tr>
            {(inv.otherCharges||[]).map((o,i)=><tr key={i} style={{ background:i%2===0?'#fff':'#f8fafc' }}><td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0' }}>{o.description}</td><td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'right', fontWeight:600 }}>{fmtCurrency(o.amount)}</td></tr>)}
          </tbody>
        </table>
      </div>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:18 }}>
        <div style={{ minWidth:280, border:'1px solid #e2e8f0', borderRadius:8, overflow:'hidden' }}>
          {[['Spare Parts',spTotal],['Labour',inv.labourAmount],...(otTotal>0?[['Other',otTotal]]:[]),['Sub Total',inv.subTotal]].map(([k,v],i)=>(
            <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'9px 14px', borderBottom:'1px solid #e2e8f0', background:i%2===0?'#f8fafc':'#fff', fontSize:13 }}>
              <span>{k}</span><span style={{ fontWeight:600 }}>{fmtCurrency(v)}</span>
            </div>
          ))}
          <div style={{ display:'flex', justifyContent:'space-between', padding:'9px 14px', borderBottom:'1px solid #e2e8f0', background:'#f8fafc', fontSize:13 }}>
            <span>GST ({inv.gstPercent}%)</span><span style={{ fontWeight:600 }}>{fmtCurrency(inv.gstAmount)}</span>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', padding:'12px 14px', background:'#1e40af', color:'#fff' }}>
            <span style={{ fontWeight:800, fontSize:15 }}>GRAND TOTAL</span>
            <span style={{ fontWeight:900, fontSize:18 }}>{fmtCurrency(inv.grandTotal)}</span>
          </div>
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:18 }}>
        <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#166534', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>Payment</div>
          <div style={{ fontWeight:700, fontSize:15, color:inv.paymentStatus==='Paid'?'#166534':inv.paymentStatus==='Partial'?'#92400e':'#991b1b' }}>{inv.paymentStatus}</div>
          {inv.amountPaid>0&&<div style={{ fontSize:13, color:'#374151', marginTop:4 }}>Paid: <strong>{fmtCurrency(inv.amountPaid)}</strong></div>}
          {inv.paymentMode&&<div style={{ fontSize:13, color:'#374151', marginTop:2 }}>Mode: <strong>{inv.paymentMode}</strong></div>}
          {inv.grandTotal-(inv.amountPaid||0)>0&&<div style={{ fontSize:13, fontWeight:700, color:'#991b1b', marginTop:4 }}>Balance Due: {fmtCurrency(inv.grandTotal-(inv.amountPaid||0))}</div>}
        </div>
        {inv.notes?<div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:8, padding:14 }}><div style={{ fontSize:10, fontWeight:700, color:'#92400e', textTransform:'uppercase', letterSpacing:1, marginBottom:6 }}>Notes</div><div style={{ fontSize:13, color:'#374151', lineHeight:1.7 }}>{inv.notes}</div></div>:<div/>}
      </div>
      <div style={{ textAlign:'center', borderTop:'1px solid #e2e8f0', paddingTop:14, fontSize:12, color:'#9ca3af' }}>
        Thank you for choosing <strong>{inv.companyName}</strong>. We value your trust!
      </div>
    </div>
  );
}

const PAY_MODES = ['Cash','UPI / GPay / PhonePe','Paytm','Credit Card','Debit Card','Net Banking','Cheque'];

export default function AllInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate,   setToDate]   = useState('');
  const [payF,     setPayF]     = useState('');
  const [selected, setSelected] = useState(null);
  const [payInv,   setPayInv]   = useState(null);
  const [payForm,  setPayForm]  = useState({ amountPaid:'', paymentMode:'', paymentStatus:'Paid', paymentDate: new Date().toISOString().split('T')[0], paymentNote:'' });
  const [saving,   setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    let qs = '?';
    if (fromDate) qs += `from=${fromDate}&`;
    if (toDate)   qs += `to=${toDate}&`;
    if (payF)     qs += `paymentStatus=${encodeURIComponent(payF)}`;
    try { const r = await axios.get(`/api/invoices/all${qs}`); setInvoices(r.data.invoices || []); }
    catch (e) { toast.error('Failed to load invoices'); }
    finally { setLoading(false); }
  }, [fromDate, toDate, payF]);

  useEffect(() => { load(); }, []); // eslint-disable-line

  const openPay = (inv) => {
    setPayInv(inv);
    setPayForm({ amountPaid:'', paymentMode:'', paymentStatus:'Paid', paymentDate: new Date().toISOString().split('T')[0], paymentNote:'' });
  };

  const savePay = async () => {
    if (!payForm.amountPaid || !payForm.paymentMode) { toast.error('Amount and mode are required'); return; }
    setSaving(true);
    try {
      await axios.put(`/api/invoices/${payInv._id}/payment`, { ...payForm, amountPaid: parseFloat(payForm.amountPaid) });
      toast.success('Payment saved!');
      setPayInv(null);
      load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const openView = async (id) => {
    const r = await axios.get(`/api/invoices/${id}`);
    setSelected(r.data.invoice);
  };

  const totalRev  = invoices.reduce((s, i) => s + i.grandTotal, 0);
  const collected = invoices.filter(i => i.paymentStatus === 'Paid').reduce((s,i) => s+i.grandTotal, 0);
  const outstanding = totalRev - collected;

  if (loading) return <div className="loading">Loading invoices…</div>;

  return (
    <>
    <div className="card">
      <div className="card-title">All Invoices</div>
      <div className="filter-bar">
        <label>From</label>
        <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        <label>To</label>
        <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
        <select value={payF} onChange={e => setPayF(e.target.value)}>
          <option value="">All Payment Status</option>
          <option>Unpaid</option><option>Partial</option><option>Paid</option>
        </select>
        <button className="btn btn-blue btn-sm" onClick={load}>🔍 Filter</button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setFromDate(''); setToDate(''); setPayF(''); }}>✕ Clear</button>
      </div>

      {invoices.length > 0 && (
        <div className="summary-strip">
          <div className="summary-chip"><div className="sc-lbl">Total Revenue</div><div className="sc-val" style={{ color:'#f1f5f9' }}>{fmtCurrency(totalRev)}</div></div>
          <div className="summary-chip"><div className="sc-lbl">Collected</div><div className="sc-val" style={{ color:'#34d399' }}>{fmtCurrency(collected)}</div></div>
          <div className="summary-chip"><div className="sc-lbl">Outstanding</div><div className="sc-val" style={{ color:'#f87171' }}>{fmtCurrency(outstanding)}</div></div>
          <div className="summary-chip"><div className="sc-lbl">Count</div><div className="sc-val" style={{ color:'#f1f5f9' }}>{invoices.length}</div></div>
        </div>
      )}

      {!invoices.length
        ? <div className="empty"><div className="ei">🧾</div>No invoices found</div>
        : (
          <div className="tbl-wrap">
            <table>
              <thead><tr>
                <th>Invoice No.</th><th>Date</th><th>Customer</th><th>Vehicle</th>
                <th>Sub Total</th><th>GST</th><th>Grand Total</th><th>Paid</th><th>Balance</th><th>Payment</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {invoices.map(inv => (
                  <tr key={inv._id}>
                    <td style={{ fontWeight:700, color:'#60a5fa' }}>{inv.invoiceNumber}</td>
                    <td style={{ color:'#64748b', whiteSpace:'nowrap' }}>{fmtDate(inv.invoiceDate)}</td>
                    <td style={{ fontWeight:600, color:'#f1f5f9' }}>{inv.customerName}</td>
                    <td>
                      <span style={{ color:'#f1f5f9' }}>{inv.vehicleBrand} {inv.vehicleModel}</span>
                      <br /><small style={{ color:'#60a5fa' }}>{inv.vehicleNumber}</small>
                    </td>
                    <td>{fmtCurrency(inv.subTotal)}</td>
                    <td style={{ color:'#94a3b8' }}>{fmtCurrency(inv.gstAmount)}</td>
                    <td style={{ fontWeight:800, fontSize:14 }}>{fmtCurrency(inv.grandTotal)}</td>
                    <td style={{ color:'#34d399', fontWeight:600 }}>{fmtCurrency(inv.amountPaid||0)}</td>
                    <td style={{ fontWeight:600, color: inv.grandTotal-(inv.amountPaid||0)>0?'#f87171':'#34d399' }}>{fmtCurrency(inv.grandTotal-(inv.amountPaid||0))}</td>
                    <td><PayBadge status={inv.paymentStatus} /></td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openView(inv._id)}>👁️ View</button>
                        <button className="btn btn-ghost btn-sm" style={{ borderColor:'#10b981', color:'#34d399' }} onClick={() => openPay(inv)}>💰 Pay</button>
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

    {/* Invoice View */}
    <Modal
      open={!!selected}
      onClose={() => setSelected(null)}
      title={selected?.invoiceNumber || 'Invoice'}
      maxWidth={900}
      headerExtra={
        <>
          <button className="btn btn-red btn-sm" onClick={() => openInvoicePrintWindow(selected)}>🖨️ Print / PDF</button>
          <button className="btn btn-ghost btn-sm" style={{ borderColor:'#10b981', color:'#34d399' }} onClick={() => { setSelected(null); openPay(selected); }}>💰 Payment</button>
        </>
      }
    >
      {selected && <InvoicePreview inv={selected} />}
    </Modal>

    {/* Payment Modal */}
    <Modal open={!!payInv} onClose={() => setPayInv(null)} title="Record Payment" maxWidth={440}>
      {payInv && (
        <>
          <div style={{ padding:'14px 16px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, marginBottom:18 }}>
            <div style={{ fontSize:13, fontWeight:600, color:'#f1f5f9' }}>{payInv.invoiceNumber}</div>
            <div style={{ fontSize:22, fontWeight:900, color:'#34d399', marginTop:4 }}>{fmtCurrency(payInv.grandTotal)}</div>
            <div style={{ fontSize:13, color:'#94a3b8', marginTop:4 }}>
              Balance: {fmtCurrency(payInv.grandTotal-(payInv.amountPaid||0))}
            </div>
          </div>
          <div className="f-grid2">
            <div className="fg">
              <label>Amount Paid ₹ <span className="req">*</span></label>
              <input type="number" min="0" placeholder="0" value={payForm.amountPaid} onChange={e => setPayForm(f=>({...f,amountPaid:e.target.value}))} />
            </div>
            <div className="fg">
              <label>Payment Mode <span className="req">*</span></label>
              <select value={payForm.paymentMode} onChange={e => setPayForm(f=>({...f,paymentMode:e.target.value}))}>
                <option value="">Select mode</option>
                {PAY_MODES.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div className="f-grid2">
            <div className="fg">
              <label>Payment Status <span className="req">*</span></label>
              <select value={payForm.paymentStatus} onChange={e => setPayForm(f=>({...f,paymentStatus:e.target.value}))}>
                <option>Unpaid</option><option>Partial</option><option>Paid</option>
              </select>
            </div>
            <div className="fg">
              <label>Payment Date</label>
              <input type="date" value={payForm.paymentDate} onChange={e => setPayForm(f=>({...f,paymentDate:e.target.value}))} />
            </div>
          </div>
          <div className="fg">
            <label>Note / Transaction ID</label>
            <input placeholder="UPI Ref: 123456789" value={payForm.paymentNote} onChange={e => setPayForm(f=>({...f,paymentNote:e.target.value}))} />
          </div>
          <button className="btn btn-green btn-full" onClick={savePay} disabled={saving}>
            {saving ? 'Saving…' : '✅ Save Payment'}
          </button>
        </>
      )}
    </Modal>
    </>
  );
}
