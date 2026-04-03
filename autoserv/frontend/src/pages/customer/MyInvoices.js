import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Modal from '../../components/Modal';
import { PayBadge } from '../../components/Badge';
import { fmtDate, fmtCurrency } from '../../utils/helpers';
import { openInvoicePrintWindow } from '../../components/InvoicePrint';

export default function MyInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axios.get('/api/invoices/my')
      .then(r => setInvoices(r.data.invoices || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openView = async (id) => {
    const r = await axios.get(`/api/invoices/${id}`);
    setSelected(r.data.invoice);
  };

  if (loading) return <div className="loading">Loading invoices…</div>;

  return (
    <>
      <div className="card">
        <div className="card-title">My Invoices</div>
        {!invoices.length
          ? <div className="empty"><div className="ei">🧾</div>No invoices yet</div>
          : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Invoice No.</th><th>Date</th><th>Vehicle</th><th>Service</th>
                    <th>Sub Total</th><th>GST</th><th>Grand Total</th><th>Payment</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(inv => (
                    <tr key={inv._id}>
                      <td style={{ fontWeight:700, color:'#60a5fa' }}>{inv.invoiceNumber}</td>
                      <td style={{ color:'#64748b', whiteSpace:'nowrap' }}>{fmtDate(inv.invoiceDate)}</td>
                      <td>
                        <strong style={{ color:'#f1f5f9' }}>{inv.vehicleBrand} {inv.vehicleModel}</strong>
                        <br /><small style={{ color:'#60a5fa' }}>{inv.vehicleNumber}</small>
                      </td>
                      <td style={{ color:'#94a3b8', fontSize:12 }}>{inv.serviceType}</td>
                      <td>{fmtCurrency(inv.subTotal)}</td>
                      <td style={{ color:'#94a3b8' }}>{fmtCurrency(inv.gstAmount)}</td>
                      <td style={{ fontWeight:800, fontSize:15 }}>{fmtCurrency(inv.grandTotal)}</td>
                      <td><PayBadge status={inv.paymentStatus} /></td>
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => openView(inv._id)}>👁️ View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.invoiceNumber || 'Invoice'}
        maxWidth={900}
        headerExtra={
          <button className="btn btn-blue btn-sm" onClick={() => openInvoicePrintWindow(selected)}>
            🖨️ Print / Save PDF
          </button>
        }
      >
        {selected && <InvoicePreview inv={selected} />}
      </Modal>
    </>
  );
}

function InvoicePreview({ inv }) {
  const spTotal = (inv.spareParts   || []).reduce((s, p) => s + p.amount, 0);
  const otTotal = (inv.otherCharges || []).reduce((s, o) => s + o.amount, 0);

  return (
    <div style={{ background:'#fff', color:'#111', borderRadius:8, padding:24, fontFamily:'Arial,sans-serif' }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', paddingBottom:16, marginBottom:18, borderBottom:'3px solid #1e40af' }}>
        <div>
          <div style={{ fontSize:20, fontWeight:900, color:'#1e40af' }}>{inv.companyName}</div>
          <div style={{ fontSize:13, color:'#374151', marginTop:4, lineHeight:1.7 }}>{inv.companyAddress}</div>
          <div style={{ fontSize:13, color:'#374151' }}>📞 {inv.companyPhone}{inv.companyEmail ? ` | ✉️ ${inv.companyEmail}` : ''}</div>
          {inv.companyGSTIN && <div style={{ fontSize:12, color:'#6b7280' }}>GSTIN: {inv.companyGSTIN}</div>}
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:28, fontWeight:900, color:'#1e40af', letterSpacing:2 }}>INVOICE</div>
          <div style={{ fontSize:14, fontWeight:800, marginTop:6 }}>{inv.invoiceNumber}</div>
          <div style={{ fontSize:12, color:'#6b7280', marginTop:3 }}>Date: {fmtDate(inv.invoiceDate)}</div>
        </div>
      </div>

      {/* Customer & Vehicle */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:18 }}>
        <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#6b7280', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>Bill To</div>
          <div style={{ fontSize:15, fontWeight:700 }}>{inv.customerName}</div>
          <div style={{ fontSize:13, color:'#374151', marginTop:4, lineHeight:1.6 }}>{inv.customerAddress}</div>
          <div style={{ fontSize:13, color:'#374151' }}>📞 {inv.customerPhone}</div>
        </div>
        <div style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#6b7280', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>Vehicle</div>
          <table style={{ fontSize:13, width:'100%', borderCollapse:'collapse' }}>
            {[['Type', inv.vehicleType],['Brand/Model', `${inv.vehicleBrand} ${inv.vehicleModel}`],['Reg. No.', inv.vehicleNumber],
              ...(inv.vehicleYear ? [['Year', inv.vehicleYear]] : []),
              ...(inv.kmReading   ? [['KM', `${inv.kmReading} km`]] : []),
              ['Service', inv.serviceType]
            ].map(([k,v]) => (
              <tr key={k}>
                <td style={{ color:'#6b7280', padding:'2px 0', width:'42%' }}>{k}</td>
                <td style={{ fontWeight:k==='Reg. No.'?800:600, color:k==='Reg. No.'?'#1e40af':'#111' }}>{v}</td>
              </tr>
            ))}
          </table>
        </div>
      </div>

      {/* Spare Parts */}
      {inv.spareParts?.length > 0 && (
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
              {inv.spareParts.map((p, i) => (
                <tr key={i} style={{ background: i%2===0?'#f8fafc':'#fff' }}>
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

      {/* Labour */}
      <div style={{ marginBottom:16 }}>
        <div style={{ fontSize:11, fontWeight:700, color:'#374151', textTransform:'uppercase', letterSpacing:1, marginBottom:7, paddingBottom:5, borderBottom:'2px solid #374151' }}>Labour & Other Charges</div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead><tr style={{ background:'#374151', color:'#fff' }}>
            <th style={{ padding:'8px 10px', textAlign:'left' }}>Description</th>
            <th style={{ padding:'8px 10px', textAlign:'right' }}>Amount</th>
          </tr></thead>
          <tbody>
            <tr style={{ background:'#f8fafc' }}>
              <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0' }}>{inv.labourDesc||'Labour Charges'}</td>
              <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'right', fontWeight:600 }}>{fmtCurrency(inv.labourAmount)}</td>
            </tr>
            {(inv.otherCharges||[]).map((o,i) => (
              <tr key={i} style={{ background: i%2===0?'#fff':'#f8fafc' }}>
                <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0' }}>{o.description}</td>
                <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'right', fontWeight:600 }}>{fmtCurrency(o.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:18 }}>
        <div style={{ minWidth:280, border:'1px solid #e2e8f0', borderRadius:8, overflow:'hidden' }}>
          {[['Spare Parts', spTotal],['Labour', inv.labourAmount],...(otTotal>0?[['Other Charges',otTotal]]:[]),['Sub Total',inv.subTotal]].map(([k,v],i)=>(
            <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'9px 14px', borderBottom:'1px solid #e2e8f0', background:i%2===0?'#f8fafc':'#fff', fontSize:13 }}>
              <span style={{ color:'#374151', fontWeight:k==='Sub Total'?700:400 }}>{k}</span>
              <span style={{ fontWeight:k==='Sub Total'?700:600 }}>{fmtCurrency(v)}</span>
            </div>
          ))}
          <div style={{ display:'flex', justifyContent:'space-between', padding:'9px 14px', borderBottom:'1px solid #e2e8f0', background:'#f8fafc', fontSize:13 }}>
            <span style={{ color:'#374151' }}>GST ({inv.gstPercent}%)</span>
            <span style={{ fontWeight:600 }}>{fmtCurrency(inv.gstAmount)}</span>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', padding:'12px 14px', background:'#1e40af', color:'#fff' }}>
            <span style={{ fontWeight:800, fontSize:15 }}>GRAND TOTAL</span>
            <span style={{ fontWeight:900, fontSize:18 }}>{fmtCurrency(inv.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Payment */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:18 }}>
        <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#166534', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>Payment</div>
          <div style={{ fontWeight:700, fontSize:15, color: inv.paymentStatus==='Paid'?'#166534':inv.paymentStatus==='Partial'?'#92400e':'#991b1b' }}>{inv.paymentStatus}</div>
          {inv.amountPaid > 0 && <div style={{ fontSize:13, color:'#374151', marginTop:4 }}>Paid: <strong>{fmtCurrency(inv.amountPaid)}</strong></div>}
          {inv.paymentMode && <div style={{ fontSize:13, color:'#374151', marginTop:2 }}>Mode: <strong>{inv.paymentMode}</strong></div>}
          {inv.grandTotal - (inv.amountPaid||0) > 0 && <div style={{ fontSize:13, fontWeight:700, color:'#991b1b', marginTop:4 }}>Balance Due: {fmtCurrency(inv.grandTotal-(inv.amountPaid||0))}</div>}
        </div>
        {inv.notes
          ? <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:8, padding:14 }}>
              <div style={{ fontSize:10, fontWeight:700, color:'#92400e', textTransform:'uppercase', letterSpacing:1, marginBottom:6 }}>Notes</div>
              <div style={{ fontSize:13, color:'#374151', lineHeight:1.7 }}>{inv.notes}</div>
            </div>
          : <div />
        }
      </div>
      <div style={{ textAlign:'center', borderTop:'1px solid #e2e8f0', paddingTop:14, fontSize:12, color:'#9ca3af' }}>
        Thank you for choosing <strong>{inv.companyName}</strong>. We value your trust!
      </div>
    </div>
  );
}
