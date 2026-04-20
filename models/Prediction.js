const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  inputData:    Object,
  riskScore:    Number,
  riskLevel:    { type: String, enum: ['low', 'medium', 'high'] },
  claudeReport: String,
  createdAt:    { type: Date, default: Date.now }
});

module.exports = mongoose.model('Prediction', predictionSchema);
