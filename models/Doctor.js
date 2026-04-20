const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  specialty:  { type: String, required: true },
  email:      String,
  phone:      String,
  experience: Number,
  rating:     { type: Number, min: 0, max: 5, default: 4.5 },
  available:  { type: Boolean, default: true },
  slots: [{
    day:    String,
    time:   String,
    booked: { type: Boolean, default: false }
  }],
  avatar:    { type: String, default: '' },
  bio:       String,
  fee:       { type: Number, default: 1500 }
});

module.exports = mongoose.model('Doctor', doctorSchema);
