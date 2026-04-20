const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// GET /api/appointments
router.get('/', auth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.userId })
      .populate('doctor', 'name specialty avatar rating')
      .sort({ date: -1 });
    res.json({ success: true, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/appointments/upcoming
router.get('/upcoming', auth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.userId, date: { $gte: new Date() }, status: { $ne: 'cancelled' } })
      .populate('doctor', 'name specialty avatar')
      .sort({ date: 1 }).limit(3);
    res.json({ success: true, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/appointments
router.post('/', auth, async (req, res) => {
  try {
    const { doctor, date, timeSlot, reason } = req.body;
    const appointment = await Appointment.create({ patient: req.userId, doctor, date, timeSlot, reason, status: 'confirmed' });
    const populated = await appointment.populate('doctor', 'name specialty');
    res.status(201).json({ success: true, data: populated, message: 'Appointment booked successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/appointments/:id/cancel
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, patient: req.userId },
      { status: 'cancelled' },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, data: appointment, message: 'Appointment cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
