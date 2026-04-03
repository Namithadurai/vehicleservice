// MongoDB Collection: service_bookings
const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status:    { type: String, required: true },
    note:      { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    customerId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customerName:       { type: String, required: true, trim: true },
    customerPhone:      { type: String, required: true, trim: true },
    customerAddress:    { type: String, required: true, trim: true },
    vehicleType:        { type: String, required: true },
    vehicleBrand:       { type: String, required: true, trim: true },
    vehicleModel:       { type: String, required: true, trim: true },
    vehicleNumber:      { type: String, required: true, trim: true },
    vehicleYear:        { type: String, default: '' },
    kmReading:          { type: String, default: '' },
    serviceType:        { type: String, required: true },
    serviceDescription: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Booking Received','Under Inspection','Work In Progress','Quality Check','Ready for Delivery','Delivered'],
      default: 'Booking Received',
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    invoiced:      { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'service_bookings' }
);

module.exports = mongoose.model('Booking', bookingSchema);
