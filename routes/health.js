const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const HealthRecord = require('../models/HealthRecord');

// POST /api/health
router.post('/', auth, async (req, res) => {
  try {
    const { bloodPressure, heartRate, bloodSugar, cholesterol, weight, height, symptoms, notes } = req.body;
    let bmi;
    if (weight && height) bmi = parseFloat((weight / ((height / 100) ** 2)).toFixed(1));
    const record = await HealthRecord.create({ user: req.userId, bloodPressure, heartRate, bloodSugar, cholesterol, weight, height, bmi, symptoms, notes });
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/health
router.get('/', auth, async (req, res) => {
  try {
    const records = await HealthRecord.find({ user: req.userId }).sort({ recordedAt: -1 }).limit(30);
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/health/latest
router.get('/latest', auth, async (req, res) => {
  try {
    const record = await HealthRecord.findOne({ user: req.userId }).sort({ recordedAt: -1 });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/health/stats
router.get('/stats', auth, async (req, res) => {
  try {
    const records = await HealthRecord.find({ user: req.userId }).sort({ recordedAt: -1 }).limit(7);
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
