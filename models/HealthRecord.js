const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bloodPressure: { systolic: Number, diastolic: Number },
  heartRate:     Number,
  bloodSugar:    Number,
  cholesterol:   Number,
  weight:        Number,
  height:        Number,
  bmi:           Number,
  symptoms:      [String],
  notes:         String,
  recordedAt:    { type: Date, default: Date.now }
});

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
