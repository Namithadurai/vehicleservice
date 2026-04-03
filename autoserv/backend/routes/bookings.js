const express = require('express');
const Booking = require('../models/Booking');
const User    = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/bookings  — customer creates booking
router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'customer')
      return res.status(403).json({ message: 'Only customers can create bookings' });
    const { customerName, customerPhone, customerAddress, vehicleType, vehicleBrand,
            vehicleModel, vehicleNumber, vehicleYear, kmReading, serviceType, serviceDescription } = req.body;
    const required = { customerName, customerPhone, customerAddress, vehicleType, vehicleBrand, vehicleModel, vehicleNumber, serviceType, serviceDescription };
    for (const [k, v] of Object.entries(required))
      if (!v || !String(v).trim()) return res.status(400).json({ message: `${k} is required` });

    const booking = await Booking.create({
      customerId: req.user._id,
      customerName: customerName.trim(), customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(), vehicleType, vehicleBrand: vehicleBrand.trim(),
      vehicleModel: vehicleModel.trim(), vehicleNumber: vehicleNumber.trim().toUpperCase(),
      vehicleYear: vehicleYear || '', kmReading: kmReading || '',
      serviceType, serviceDescription: serviceDescription.trim(),
      statusHistory: [{ status: 'Booking Received', note: 'Your booking has been received. We will contact you shortly.' }],
    });
    res.status(201).json({ booking });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/bookings/my  — customer's own bookings
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ customerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/bookings/all  — admin sees all
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('customerId', 'name email phone address')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/bookings/customers  — admin gets registered customers list
router.get('/customers', protect, adminOnly, async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
    res.json({ customers });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/bookings/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('customerId', 'name email phone address');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    const isOwner = booking.customerId._id.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isOwner)
      return res.status(403).json({ message: 'Access denied' });
    res.json({ booking });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/bookings/:id/status  — admin updates status
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, note } = req.body;
    const valid = ['Booking Received','Under Inspection','Work In Progress','Quality Check','Ready for Delivery','Delivered'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    booking.status = status;
    booking.statusHistory.push({ status, note: note || '', updatedAt: new Date() });
    await booking.save();
    res.json({ booking });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
