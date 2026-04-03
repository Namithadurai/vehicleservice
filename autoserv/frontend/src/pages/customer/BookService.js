import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const VEHICLE_TYPES   = ['Car','Bike / Scooter','SUV','Van','Truck','Auto Rickshaw'];
const SERVICE_TYPES   = [
  'Free Service','Paid Service',
  '1st Service (0–1,000 km)','2nd Service (1,000–5,000 km)','3rd Service (5,000–10,000 km)',
  'General Repair','Accident Repair','Engine Oil Change','Tyre Service',
  'Battery Service','AC Service','Brake Service','Full Service',
];

const INIT = { customerName:'', customerPhone:'', customerAddress:'', vehicleType:'', vehicleBrand:'', vehicleModel:'', vehicleNumber:'', vehicleYear:'', kmReading:'', serviceType:'', serviceDescription:'' };

export default function BookService() {
  const { user }         = useAuth();
  const [form, setForm]  = useState({ ...INIT, customerName: user?.name || '', customerPhone: user?.phone || '', customerAddress: user?.address || '' });
  const [busy, setBusy]  = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = ['customerName','customerPhone','customerAddress','vehicleType','vehicleBrand','vehicleModel','vehicleNumber','serviceType','serviceDescription'];
    for (const k of required) {
      if (!form[k]) { toast.error(`Please fill: ${k.replace(/([A-Z])/g,' $1').toLowerCase()}`); return; }
    }
    setBusy(true);
    try {
      await axios.post('/api/bookings', { ...form, vehicleNumber: form.vehicleNumber.toUpperCase() });
      toast.success('Booking submitted successfully! We will contact you shortly.');
      setForm(f => ({ ...INIT, customerName: f.customerName, customerPhone: f.customerPhone, customerAddress: f.customerAddress }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit booking');
    } finally { setBusy(false); }
  };

  return (
    <div className="card">
      <div className="card-title">Book a Service</div>
      <form onSubmit={handleSubmit}>

        {/* Your Details */}
        <div style={{ marginBottom:22 }}>
          <div className="sec-head">Your Details</div>
          <div className="f-grid2">
            <div className="fg"><label>Full Name <span className="req">*</span></label><input placeholder="Your full name" value={form.customerName} onChange={set('customerName')} /></div>
            <div className="fg"><label>Phone Number <span className="req">*</span></label><input type="tel" placeholder="9876543210" value={form.customerPhone} onChange={set('customerPhone')} /></div>
          </div>
          <div className="fg"><label>Address <span className="req">*</span></label><textarea rows={2} placeholder="Door no., Street, City, PIN" value={form.customerAddress} onChange={set('customerAddress')} /></div>
        </div>

        {/* Vehicle Details */}
        <div style={{ marginBottom:22 }}>
          <div className="sec-head">Vehicle Details</div>
          <div className="f-grid3">
            <div className="fg">
              <label>Vehicle Type <span className="req">*</span></label>
              <select value={form.vehicleType} onChange={set('vehicleType')}>
                <option value="">Select type</option>
                {VEHICLE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="fg"><label>Brand <span className="req">*</span></label><input placeholder="Toyota, Honda, TVS…" value={form.vehicleBrand} onChange={set('vehicleBrand')} /></div>
            <div className="fg"><label>Model <span className="req">*</span></label><input placeholder="Innova, City, Apache…" value={form.vehicleModel} onChange={set('vehicleModel')} /></div>
          </div>
          <div className="f-grid3">
            <div className="fg"><label>Registration No. <span className="req">*</span></label><input placeholder="TN01AB1234" value={form.vehicleNumber} onChange={set('vehicleNumber')} style={{ textTransform:'uppercase' }} /></div>
            <div className="fg"><label>Year of Manufacture</label><input placeholder="2019" value={form.vehicleYear} onChange={set('vehicleYear')} /></div>
            <div className="fg"><label>KM Reading</label><input placeholder="45000" value={form.kmReading} onChange={set('kmReading')} /></div>
          </div>
        </div>

        {/* Service Details */}
        <div style={{ marginBottom:22 }}>
          <div className="sec-head">Service Details</div>
          <div className="f-grid2">
            <div className="fg">
              <label>Service Type <span className="req">*</span></label>
              <select value={form.serviceType} onChange={set('serviceType')}>
                <option value="">Select service type</option>
                {SERVICE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="fg"><label>Preferred Date</label><input type="date" value={form.preferredDate} onChange={set('preferredDate')} /></div>
          </div>
          <div className="fg">
            <label>Description of Issue / Work Required <span className="req">*</span></label>
            <textarea rows={4} placeholder="Describe the problem or what needs to be done in detail. E.g. 'Engine makes noise when starting, oil leak from bottom, AC not cooling'…" value={form.serviceDescription} onChange={set('serviceDescription')} />
          </div>
        </div>

        <button className="btn btn-blue" type="submit" disabled={busy}>
          {busy ? '⏳ Submitting…' : '📋 Submit Booking'}
        </button>
      </form>
    </div>
  );
}
