const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor:   { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date:     { type: Date, required: true },
  timeSlot: { type: String, required: true },
  reason:   String,
  status:   { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  notes:    String,
  createdAt:{ type: Date, default: Date.now }
});

module.exports = mongoose.model('Appointment', appointmentSchema);
