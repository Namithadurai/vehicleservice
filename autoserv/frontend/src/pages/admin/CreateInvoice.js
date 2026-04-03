import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLocation } from 'react-router-dom';
import Modal from '../../components/Modal';
import { fmtDate, fmtCurrency } from '../../utils/helpers';
import { openInvoicePrintWindow } from '../../components/InvoicePrint';

function InvoicePreview({ inv }) {
  const spTotal = (inv.spareParts   || []).reduce((s, p) => s + p.amount, 0);
  const otTotal = (inv.otherCharges || []).reduce((s, o) => s + o.amount, 0);
  return (
    <div style={{ background:'#fff', color:'#111', borderRadius:8, padding:24, fontFamily:'Arial,sans-serif' }}>
      <div style={{ display:'flex', justifyContent:'space-between', paddingBottom:16, marginBottom:18, borderBottom:'3px solid #1e40af' }}>
        <div>
          <div style={{ fontSize:20, fontWeight:900, color:'#1e40af' }}>{inv.companyName}</div>
          <div style={{ fontSize:13, color:'#374151', marginTop:4, lineHeight:1.7 }}>{inv.companyAddress}</div>
          <div style={{ fontSize:13 }}>📞 {inv.companyPhone}{inv.companyEmail ? ` | ✉️ ${inv.companyEmail}` : ''}</div>
          {inv.companyGSTIN && <div style={{ fontSize:12, color:'#6b7280' }}>GSTIN: {inv.companyGSTIN}</div>}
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
          <div style={{ fontSize:13, color:'#374151' }}>{inv.vehicleType} · <strong style={{ color:'#1e40af' }}>{inv.vehicleNumber}</strong></div>
          {inv.vehicleYear && <div style={{ fontSize:13, color:'#6b7280' }}>Year: {inv.vehicleYear}</div>}
          {inv.kmReading   && <div style={{ fontSize:13, color:'#6b7280' }}>KM: {inv.kmReading} km</div>}
          <div style={{ fontSize:13, fontWeight:600, marginTop:4 }}>{inv.serviceType}</div>
        </div>
      </div>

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
            <tr style={{ background:'#f8fafc' }}>
              <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0' }}>{inv.labourDesc||'Labour Charges'}</td>
              <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'right', fontWeight:600 }}>{fmtCurrency(inv.labourAmount)}</td>
            </tr>
            {(inv.otherCharges||[]).map((o,i) => (
              <tr key={i} style={{ background:i%2===0?'#fff':'#f8fafc' }}>
                <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0' }}>{o.description}</td>
                <td style={{ padding:'8px 10px', borderBottom:'1px solid #e2e8f0', textAlign:'right', fontWeight:600 }}>{fmtCurrency(o.amount)}</td>
              </tr>
            ))}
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

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#166534', textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>Payment</div>
          <div style={{ fontWeight:700, fontSize:15, color:inv.paymentStatus==='Paid'?'#166534':inv.paymentStatus==='Partial'?'#92400e':'#991b1b' }}>{inv.paymentStatus}</div>
          {inv.grandTotal-(inv.amountPaid||0)>0 && <div style={{ fontSize:13, fontWeight:700, color:'#991b1b', marginTop:4 }}>Balance Due: {fmtCurrency(inv.grandTotal-(inv.amountPaid||0))}</div>}
        </div>
        {inv.notes ? <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:8, padding:14 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#92400e', textTransform:'uppercase', letterSpacing:1, marginBottom:6 }}>Notes</div>
          <div style={{ fontSize:13, color:'#374151', lineHeight:1.7 }}>{inv.notes}</div>
        </div> : <div />}
      </div>
      <div style={{ textAlign:'center', borderTop:'1px solid #e2e8f0', paddingTop:14, fontSize:12, color:'#9ca3af', marginTop:18 }}>
        Thank you for choosing <strong>{inv.companyName}</strong>. We value your trust!
      </div>
    </div>
  );
}

/* ── Spare Part Row ── */
function SpareRow({ row, onChange, onRemove, isFirst }) {
  const set = (k) => (e) => {
    const updated = { ...row, [k]: e.target.value };
    if (k === 'qty' || k === 'unitPrice') {
      updated.amount = (parseFloat(updated.qty)||0) * (parseFloat(updated.unitPrice)||0);
    }
    onChange(updated);
  };
  return (
    <div className="spare-grid">
      <div className="fg">
        {isFirst && <label>Part Name</label>}
        <input placeholder="e.g. Oil Filter" value={row.partName} onChange={set('partName')} />
      </div>
      <div className="fg">
        {isFirst && <label>Part No.</label>}
        <input placeholder="OEM-001" value={row.partNumber} onChange={set('partNumber')} />
      </div>
      <div className="fg">
        {isFirst && <label>Qty</label>}
        <input type="number" min="1" value={row.qty} onChange={set('qty')} />
      </div>
      <div className="fg">
        {isFirst && <label>Unit Price ₹</label>}
        <input type="number" min="0" value={row.unitPrice} onChange={set('unitPrice')} />
      </div>
      <div className="fg">
        {isFirst && <label>Amount ₹</label>}
        <input readOnly value={(row.amount||0).toFixed(2)} />
      </div>
      <button onClick={onRemove} style={{ background:'none', border:'none', color:'#ef4444', fontSize:20, cursor:'pointer', paddingBottom: isFirst ? 0 : 16, alignSelf:'end' }}>✕</button>
    </div>
  );
}

/* ── Other Charge Row ── */
function OtherRow({ row, onChange, onRemove }) {
  return (
    <div className="f-grid2" style={{ marginBottom:10 }}>
      <div className="fg" style={{ marginBottom:0 }}>
        <input placeholder="Description e.g. Wheel Alignment" value={row.description} onChange={e => onChange({ ...row, description: e.target.value })} />
      </div>
      <div className="fg" style={{ marginBottom:0, display:'flex', gap:8, alignItems:'center' }}>
        <input type="number" min="0" placeholder="Amount ₹" value={row.amount} onChange={e => onChange({ ...row, amount: parseFloat(e.target.value)||0 })} style={{ flex:1 }} />
        <button onClick={onRemove} style={{ background:'none', border:'none', color:'#ef4444', fontSize:20, cursor:'pointer', flexShrink:0 }}>✕</button>
      </div>
    </div>
  );
}

const EMPTY_SPARE = () => ({ partName:'', partNumber:'', qty:1, unitPrice:0, amount:0 });
const EMPTY_OTHER = () => ({ description:'', amount:0 });

export default function CreateInvoice() {
  const location   = useLocation();
  const stateData  = location.state || {};

  const [customers,   setCustomers]   = useState([]);
  const [bookings,    setBookings]    = useState([]);
  const [selCustomer, setSelCustomer] = useState(stateData.customerId || '');
  const [selBooking,  setSelBooking]  = useState('');
  const [bkData,      setBkData]      = useState(null);

  const [company, setCompany] = useState({ name:'', address:'', phone:'', email:'', gstin:'' });
  const [spareParts,   setSpareParts]   = useState([EMPTY_SPARE()]);
  const [otherCharges, setOtherCharges] = useState([]);
  const [labourDesc,   setLabourDesc]   = useState('Labour Charges');
  const [labourAmt,    setLabourAmt]    = useState(0);
  const [gstPct,       setGstPct]       = useState(18);
  const [invDate,      setInvDate]      = useState(new Date().toISOString().split('T')[0]);
  const [notes,        setNotes]        = useState('');

  const [busy,       setBusy]       = useState(false);
  const [createdInv, setCreatedInv] = useState(null);

  // Computed totals
  const spTotal  = spareParts.reduce((s, p) => s + (p.amount||0), 0);
  const otTotal  = otherCharges.reduce((s, o) => s + (o.amount||0), 0);
  const subTotal = spTotal + (parseFloat(labourAmt)||0) + otTotal;
  const gstAmt   = subTotal * (parseFloat(gstPct)||0) / 100;
  const grandTotal = subTotal + gstAmt;

  useEffect(() => {
    Promise.all([
      axios.get('/api/bookings/customers'),
      axios.get('/api/bookings/all'),
    ]).then(([cr, br]) => {
      setCustomers(cr.data.customers || []);
      setBookings(br.data.bookings   || []);
    }).catch(console.error);
  }, []);

  // If jumped here with a bookingId from AllBookings
  useEffect(() => {
    if (stateData.bookingId && bookings.length) {
      const bk = bookings.find(b => b._id === stateData.bookingId);
      if (bk) {
        const cid = bk.customerId?._id || bk.customerId;
        setSelCustomer(String(cid));
        setSelBooking(bk._id);
        setBkData(bk);
      }
    }
  }, [stateData.bookingId, bookings]);

  const custBookings = bookings.filter(b => {
    const cid = String(b.customerId?._id || b.customerId);
    return cid === String(selCustomer);
  });

  const handleCustomerChange = (e) => {
    setSelCustomer(e.target.value);
    setSelBooking('');
    setBkData(null);
  };

  const handleBookingChange = (e) => {
    const id = e.target.value;
    setSelBooking(id);
    const bk = bookings.find(b => b._id === id);
    setBkData(bk || null);
  };

  const setComp = (k) => (e) => setCompany(c => ({ ...c, [k]: e.target.value }));

  const updateSpare = (i, val) => setSpareParts(prev => prev.map((s, idx) => idx===i ? val : s));
  const removeSpare = (i) => setSpareParts(prev => prev.filter((_, idx) => idx !== i));
  const addSpare    = () => setSpareParts(prev => [...prev, EMPTY_SPARE()]);

  const updateOther = (i, val) => setOtherCharges(prev => prev.map((o, idx) => idx===i ? val : o));
  const removeOther = (i) => setOtherCharges(prev => prev.filter((_, idx) => idx !== i));
  const addOther    = () => setOtherCharges(prev => [...prev, EMPTY_OTHER()]);

  const handleGenerate = async () => {
    if (!selBooking)        { toast.error('Please select a booking'); return; }
    if (!company.name || !company.address || !company.phone) { toast.error('Company name, address and phone are required'); return; }
    setBusy(true);
    try {
      const payload = {
        bookingId:  selBooking,
        customerId: selCustomer,
        companyName: company.name, companyAddress: company.address,
        companyPhone: company.phone, companyEmail: company.email, companyGSTIN: company.gstin,
        customerName:    bkData?.customerName    || '',
        customerPhone:   bkData?.customerPhone   || '',
        customerAddress: bkData?.customerAddress || '',
        vehicleType:     bkData?.vehicleType     || '',
        vehicleBrand:    bkData?.vehicleBrand    || '',
        vehicleModel:    bkData?.vehicleModel    || '',
        vehicleNumber:   bkData?.vehicleNumber   || '',
        vehicleYear:     bkData?.vehicleYear     || '',
        kmReading:       bkData?.kmReading       || '',
        serviceType:     bkData?.serviceType     || '',
        spareParts: spareParts.filter(p => p.partName.trim()),
        labourDesc, labourAmount: parseFloat(labourAmt)||0,
        otherCharges: otherCharges.filter(o => o.description.trim()),
        subTotal, gstPercent: parseFloat(gstPct)||18,
        gstAmount: gstAmt, grandTotal, notes, invoiceDate: invDate,
      };
      const r = await axios.post('/api/invoices', payload);
      setCreatedInv(r.data.invoice);
      toast.success(`Invoice ${r.data.invoice.invoiceNumber} created!`);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to generate invoice');
    } finally { setBusy(false); }
  };

  const resetForm = () => {
    setSelCustomer(''); setSelBooking(''); setBkData(null);
    setCompany({ name:'', address:'', phone:'', email:'', gstin:'' });
    setSpareParts([EMPTY_SPARE()]); setOtherCharges([]);
    setLabourDesc('Labour Charges'); setLabourAmt(0); setGstPct(18); setNotes('');
    setInvDate(new Date().toISOString().split('T')[0]);
    setCreatedInv(null);
  };

  return (
    <>
    <div className="card">
      <div className="card-title">Create Invoice</div>

      {/* STEP 1 */}
      <div style={{ marginBottom:22 }}>
        <div className="sec-head">Step 1 — Select Customer &amp; Booking</div>
        <div className="f-grid2">
          <div className="fg">
            <label>Customer <span className="req">*</span></label>
            <select value={selCustomer} onChange={handleCustomerChange}>
              <option value="">— Select a customer —</option>
              {customers.map(c => <option key={c._id} value={c._id}>{c.name} ({c.email})</option>)}
            </select>
          </div>
          <div className="fg">
            <label>Booking <span className="req">*</span></label>
            <select value={selBooking} onChange={handleBookingChange} disabled={!selCustomer}>
              <option value="">— Select booking —</option>
              {custBookings.map(b => (
                <option key={b._id} value={b._id}>
                  {b.vehicleBrand} {b.vehicleModel} · {b.vehicleNumber} · {b.serviceType} · {fmtDate(b.createdAt)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="divider" />

      {/* STEP 2 */}
      <div style={{ marginBottom:22 }}>
        <div className="sec-head">Step 2 — Company / Service Centre Details</div>
        <div className="f-grid2">
          <div className="fg"><label>Company Name <span className="req">*</span></label><input placeholder="AutoServ Service Centre" value={company.name} onChange={setComp('name')} /></div>
          <div className="fg"><label>Phone <span className="req">*</span></label><input placeholder="+91 98765 43210" value={company.phone} onChange={setComp('phone')} /></div>
        </div>
        <div className="fg"><label>Address <span className="req">*</span></label><textarea rows={2} placeholder="123, Anna Nagar, Chennai – 600 040, Tamil Nadu" value={company.address} onChange={setComp('address')} /></div>
        <div className="f-grid2">
          <div className="fg"><label>GSTIN</label><input placeholder="22AAAAA0000A1Z5" value={company.gstin} onChange={setComp('gstin')} /></div>
          <div className="fg"><label>Email</label><input placeholder="service@autoserv.com" value={company.email} onChange={setComp('email')} /></div>
        </div>
      </div>

      <div className="divider" />

      {/* STEP 3 — Auto-filled */}
      <div style={{ marginBottom:22 }}>
        <div className="sec-head">Step 3 — Customer &amp; Vehicle <span style={{ color:'#3b82f6', fontWeight:500, textTransform:'none', letterSpacing:0 }}>(auto-filled from booking)</span></div>
        {bkData ? (
          <>
            <div className="f-grid2">
              <div className="fg"><label>Customer Name</label><input readOnly value={bkData.customerName||''} /></div>
              <div className="fg"><label>Customer Phone</label><input readOnly value={bkData.customerPhone||''} /></div>
            </div>
            <div className="fg"><label>Customer Address</label><textarea readOnly rows={2} value={bkData.customerAddress||''} style={{ background:'#0c1a2e', color:'#64748b', cursor:'default' }} /></div>
            <div className="f-grid3">
              <div className="fg"><label>Vehicle Type</label><input readOnly value={bkData.vehicleType||''} /></div>
              <div className="fg"><label>Brand</label><input readOnly value={bkData.vehicleBrand||''} /></div>
              <div className="fg"><label>Model</label><input readOnly value={bkData.vehicleModel||''} /></div>
            </div>
            <div className="f-grid3">
              <div className="fg"><label>Reg. Number</label><input readOnly value={bkData.vehicleNumber||''} /></div>
              <div className="fg"><label>Year</label><input readOnly value={bkData.vehicleYear||''} /></div>
              <div className="fg"><label>KM Reading</label><input readOnly value={bkData.kmReading||''} /></div>
            </div>
            <div className="fg"><label>Service Type</label><input readOnly value={bkData.serviceType||''} /></div>
          </>
        ) : (
          <div style={{ padding:'20px', background:'#0f172a', border:'1px dashed #334155', borderRadius:8, color:'#475569', fontSize:13 }}>
            ← Select a customer and booking above to auto-fill vehicle details
          </div>
        )}
      </div>

      <div className="divider" />

      {/* STEP 4 — Spare Parts */}
      <div style={{ marginBottom:22 }}>
        <div className="sec-head">Step 4 — Spare Parts</div>
        {spareParts.map((row, i) => (
          <SpareRow key={i} row={row} isFirst={i===0} onChange={v => updateSpare(i, v)} onRemove={() => removeSpare(i)} />
        ))}
        <button className="btn btn-ghost btn-sm" onClick={addSpare} style={{ marginTop:8 }}>＋ Add Spare Part</button>
      </div>

      <div className="divider" />

      {/* STEP 5 — Labour */}
      <div style={{ marginBottom:22 }}>
        <div className="sec-head">Step 5 — Labour &amp; Other Charges</div>
        <div className="f-grid2">
          <div className="fg"><label>Labour Description</label><input value={labourDesc} onChange={e => setLabourDesc(e.target.value)} /></div>
          <div className="fg"><label>Labour Amount ₹</label><input type="number" min="0" value={labourAmt} onChange={e => setLabourAmt(e.target.value)} /></div>
        </div>
        {otherCharges.map((row, i) => (
          <OtherRow key={i} row={row} onChange={v => updateOther(i, v)} onRemove={() => removeOther(i)} />
        ))}
        <button className="btn btn-ghost btn-sm" onClick={addOther} style={{ marginTop:8 }}>＋ Add Other Charge</button>
      </div>

      <div className="divider" />

      {/* STEP 6 — Totals */}
      <div style={{ marginBottom:22 }}>
        <div className="sec-head">Step 6 — Totals, GST &amp; Notes</div>
        <div className="f-grid4">
          <div className="fg"><label>Sub Total ₹</label><input readOnly value={subTotal.toFixed(2)} /></div>
          <div className="fg"><label>GST %</label><input type="number" min="0" max="28" value={gstPct} onChange={e => setGstPct(e.target.value)} /></div>
          <div className="fg"><label>GST Amount ₹</label><input readOnly value={gstAmt.toFixed(2)} /></div>
          <div className="fg"><label>Grand Total ₹</label><input readOnly value={grandTotal.toFixed(2)} style={{ color:'#34d399', fontWeight:700, fontSize:16, background:'#0a1f14', borderColor:'#14532d' }} /></div>
        </div>
        <div className="f-grid2">
          <div className="fg"><label>Invoice Date</label><input type="date" value={invDate} onChange={e => setInvDate(e.target.value)} /></div>
          <div className="fg"><label>Notes / Remarks</label><input placeholder="Warranty info, next service date…" value={notes} onChange={e => setNotes(e.target.value)} /></div>
        </div>
      </div>

      <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
        <button className="btn btn-red" onClick={handleGenerate} disabled={busy}>
          {busy ? '⏳ Generating…' : '🧾 Generate Invoice'}
        </button>
        <button className="btn btn-ghost" onClick={resetForm}>↺ Reset Form</button>
      </div>
    </div>

    {/* Invoice Preview Modal */}
    <Modal
      open={!!createdInv}
      onClose={() => setCreatedInv(null)}
      title={createdInv?.invoiceNumber || 'Invoice'}
      maxWidth={900}
      headerExtra={
        <button className="btn btn-red btn-sm" onClick={() => openInvoicePrintWindow(createdInv)}>
          🖨️ Print / Save PDF
        </button>
      }
    >
      {createdInv && <InvoicePreview inv={createdInv} />}
    </Modal>
    </>
  );
}
