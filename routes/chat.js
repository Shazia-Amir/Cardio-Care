const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ChatHistory = require('../models/ChatHistory');
const HealthRecord = require('../models/HealthRecord');

// POST /api/chat
router.post('/', auth, async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Message required' });

    const healthRecord = await HealthRecord.findOne({ user: req.userId }).sort({ recordedAt: -1 });

    let reply;
    try {
      const Anthropic = require('@anthropic-ai/sdk');
      const client = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });

      const systemPrompt = `You are Dr. AI, a compassionate cardiac health consultant on the CARDIO CARE platform.
${healthRecord ? `Patient's latest readings:
- BP: ${healthRecord.bloodPressure?.systolic || 'N/A'}/${healthRecord.bloodPressure?.diastolic || 'N/A'} mmHg
- Heart Rate: ${healthRecord.heartRate || 'N/A'} bpm
- Blood Sugar: ${healthRecord.bloodSugar || 'N/A'} mg/dL
- Cholesterol: ${healthRecord.cholesterol || 'N/A'} mg/dL
- BMI: ${healthRecord.bmi || 'N/A'}` : 'No health records available yet.'}

Guidelines:
- Be empathetic, clear, and supportive
- Never definitively diagnose conditions
- Always recommend consulting a real doctor for serious concerns
- Provide practical, actionable advice
- Keep responses concise (under 200 words)
- For emergencies, immediately advise calling 1122 (Pakistan emergency)`;

      const messages = [
        ...history.slice(-6).map(h => ({ role: h.role, content: h.content })),
        { role: 'user', content: message }
      ];

      const response = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 400,
        system: systemPrompt,
        messages
      });
      reply = response.content[0].text;
    } catch (e) {
      // Fallback responses when API not available
      const fallbacks = [
        "Thank you for your question. Based on general cardiac health guidelines, I recommend maintaining a healthy diet, regular exercise (30 min daily), and monitoring your blood pressure regularly. Please consult your doctor for personalized advice.",
        "That's an important concern. Heart health requires attention to diet, exercise, stress management, and regular checkups. If you're experiencing chest pain or shortness of breath, please seek immediate medical attention.",
        "I understand your concern. For cardiac health, it's important to: limit salt and saturated fats, exercise regularly, avoid smoking, manage stress, and take prescribed medications consistently. Book an appointment with one of our cardiologists for a detailed evaluation."
      ];
      reply = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    // Save to chat history
    await ChatHistory.findOneAndUpdate(
      { user: req.userId },
      { $push: { messages: [{ role: 'user', content: message }, { role: 'assistant', content: reply }] } },
      { upsert: true, new: true }
    );

    res.json({ success: true, data: { reply } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/chat/history
router.get('/history', auth, async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({ user: req.userId });
    res.json({ success: true, data: chat ? chat.messages.slice(-20) : [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/chat/clear
router.delete('/clear', auth, async (req, res) => {
  try {
    await ChatHistory.findOneAndUpdate({ user: req.userId }, { messages: [] });
    res.json({ success: true, message: 'Chat cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
