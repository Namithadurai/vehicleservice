const express = require('express');
const Invoice = require('../models/Invoice');
const Booking = require('../models/Booking');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/invoices  — admin creates invoice
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { bookingId, companyName, companyAddress, companyPhone } = req.body;
    if (!bookingId || !companyName || !companyAddress || !companyPhone)
      return res.status(400).json({ message: 'Booking, company name, address and phone are required' });
    const invoice = await Invoice.create(req.body);
    await Booking.findByIdAndUpdate(bookingId, { invoiced: true });
    res.status(201).json({ invoice });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/invoices/all  — admin, with optional date + payment filters
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const { from, to, paymentStatus } = req.query;
    const filter = {};
    if (from || to) {
      filter.invoiceDate = {};
      if (from) filter.invoiceDate.$gte = new Date(from);
      if (to)   { const d = new Date(to); d.setHours(23,59,59,999); filter.invoiceDate.$lte = d; }
    }
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    const invoices = await Invoice.find(filter)
      .populate('bookingId', 'serviceDescription')
      .populate('customerId', 'name email')
      .sort({ invoiceDate: -1 });
    res.json({ invoices });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/invoices/my  — customer's own invoices
router.get('/my', protect, async (req, res) => {
  try {
    const invoices = await Invoice.find({ customerId: req.user._id }).sort({ invoiceDate: -1 });
    res.json({ invoices });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/invoices/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    const isOwner = invoice.customerId.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isOwner)
      return res.status(403).json({ message: 'Access denied' });
    res.json({ invoice });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/invoices/:id/payment  — admin records payment
router.put('/:id/payment', protect, adminOnly, async (req, res) => {
  try {
    const { amountPaid, paymentMode, paymentStatus, paymentDate, paymentNote } = req.body;
    if (!amountPaid || !paymentMode || !paymentStatus)
      return res.status(400).json({ message: 'Amount, mode and status are required' });
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { amountPaid, paymentMode, paymentStatus, paymentNote: paymentNote || '', paymentDate: paymentDate || new Date() },
      { new: true }
    );
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    res.json({ invoice });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
