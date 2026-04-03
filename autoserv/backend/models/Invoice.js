// MongoDB Collection: invoices
const mongoose = require('mongoose');

const sparePartSchema = new mongoose.Schema(
  {
    partName:   { type: String, required: true },
    partNumber: { type: String, default: '' },
    qty:        { type: Number, required: true, min: 1 },
    unitPrice:  { type: Number, required: true, min: 0 },
    amount:     { type: Number, required: true },
  },
  { _id: false }
);

const otherChargeSchema = new mongoose.Schema(
  { description: { type: String, required: true }, amount: { type: Number, required: true, min: 0 } },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber:   { type: String, unique: true },
    bookingId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    customerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
    companyName:     { type: String, required: true },
    companyAddress:  { type: String, required: true },
    companyPhone:    { type: String, required: true },
    companyEmail:    { type: String, default: '' },
    companyGSTIN:    { type: String, default: '' },
    customerName:    { type: String, required: true },
    customerPhone:   { type: String, required: true },
    customerAddress: { type: String, required: true },
    vehicleType:     { type: String },
    vehicleBrand:    { type: String },
    vehicleModel:    { type: String },
    vehicleNumber:   { type: String },
    vehicleYear:     { type: String, default: '' },
    kmReading:       { type: String, default: '' },
    serviceType:     { type: String },
    spareParts:      { type: [sparePartSchema],   default: [] },
    labourDesc:      { type: String, default: 'Labour Charges' },
    labourAmount:    { type: Number, default: 0 },
    otherCharges:    { type: [otherChargeSchema], default: [] },
    subTotal:        { type: Number, required: true },
    gstPercent:      { type: Number, default: 18 },
    gstAmount:       { type: Number, default: 0 },
    grandTotal:      { type: Number, required: true },
    paymentStatus:   { type: String, enum: ['Unpaid','Partial','Paid'], default: 'Unpaid' },
    amountPaid:      { type: Number, default: 0 },
    paymentMode:     { type: String, default: '' },
    paymentDate:     { type: Date },
    paymentNote:     { type: String, default: '' },
    invoiceDate:     { type: Date, default: Date.now },
    notes:           { type: String, default: '' },
  },
  { timestamps: true, collection: 'invoices' }
);

invoiceSchema.pre('save', async function (next) {
  if (this.invoiceNumber) return next();
  const count = await mongoose.model('Invoice').countDocuments();
  const year  = new Date().getFullYear();
  this.invoiceNumber = `INV-${year}-${String(count + 1).padStart(4, '0')}`;
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);
