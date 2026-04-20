const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Prediction = require('../models/Prediction');

function normalize(val, min, max) {
  return Math.min(1, Math.max(0, (val - min) / (max - min)));
}

function normalizeInputs(raw) {
  return {
    age:           normalize(raw.age, 18, 90),
    bp_systolic:   normalize(raw.bp_systolic, 90, 200),
    bp_diastolic:  normalize(raw.bp_diastolic, 60, 130),
    cholesterol:   normalize(raw.cholesterol, 100, 400),
    bloodSugar:    normalize(raw.bloodSugar, 70, 400),
    bmi:           normalize(raw.bmi, 15, 50),
    heartRate:     normalize(raw.heartRate, 40, 180),
    smoker:        raw.smoker ? 1 : 0,
    diabetic:      raw.diabetic ? 1 : 0,
    familyHistory: raw.familyHistory ? 1 : 0
  };
}

function calculateRiskScore(inputs) {
  // Rule-based risk calculation (fallback when brain.js model not trained)
  let score = 0;
  if (inputs.age > 0.5) score += 0.15;
  if (inputs.bp_systolic > 0.5) score += 0.20;
  if (inputs.cholesterol > 0.5) score += 0.15;
  if (inputs.bloodSugar > 0.5) score += 0.10;
  if (inputs.smoker) score += 0.15;
  if (inputs.diabetic) score += 0.10;
  if (inputs.familyHistory) score += 0.10;
  if (inputs.bmi > 0.6) score += 0.05;
  return Math.min(0.99, score);
}

function generateLocalReport(data, riskScore, riskLevel) {
  const pct = Math.round(riskScore * 100);
  const factors = [];
  if (data.smoker) factors.push('smoking');
  if (data.diabetic) factors.push('diabetes');
  if (data.familyHistory) factors.push('family history of heart disease');
  if (data.bp_systolic > 140) factors.push('high blood pressure');
  if (data.cholesterol > 200) factors.push('elevated cholesterol');

  const factorText = factors.length > 0
    ? `Key risk factors identified: ${factors.join(', ')}.`
    : 'No major standalone risk factors, but overall profile warrants monitoring.';

  const advice = riskLevel === 'low'
    ? 'Maintain your healthy lifestyle with regular exercise and balanced diet.'
    : riskLevel === 'medium'
    ? 'Schedule a cardiac checkup within 3 months. Consider dietary changes and increased physical activity.'
    : 'Please consult a cardiologist as soon as possible. Your risk profile requires immediate medical attention.';

  return `CARDIO CARE Risk Assessment Report\n\nRisk Level: ${riskLevel.toUpperCase()} (${pct}%)\n\n${factorText}\n\nRecommendations:\n${advice}\n\nNote: This is an AI-generated assessment. Always consult a qualified cardiologist for medical decisions.`;
}

// POST /api/predict
router.post('/', auth, async (req, res) => {
  try {
    const raw = req.body;
    const normalized = normalizeInputs(raw);

    let riskScore;
    try {
      const brain = require('brain.js');
      const fs = require('fs');
      const modelPath = require('path').join(__dirname, '../ml/model.json');
      if (fs.existsSync(modelPath)) {
        const net = new brain.NeuralNetwork();
        net.fromJSON(JSON.parse(fs.readFileSync(modelPath)));
        const result = net.run(normalized);
        riskScore = result.risk || calculateRiskScore(normalized);
      } else {
        riskScore = calculateRiskScore(normalized);
      }
    } catch (e) {
      riskScore = calculateRiskScore(normalized);
    }

    const riskLevel = riskScore < 0.35 ? 'low' : riskScore < 0.65 ? 'medium' : 'high';

    let claudeReport;
    try {
      const Anthropic = require('@anthropic-ai/sdk');
      const client = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });
      const prompt = `You are a cardiology AI assistant for CARDIO CARE platform.\n\nPatient Profile:\n- Age: ${raw.age}, Gender: ${raw.gender || 'not specified'}\n- Blood Pressure: ${raw.bp_systolic}/${raw.bp_diastolic} mmHg\n- Cholesterol: ${raw.cholesterol} mg/dL\n- Blood Sugar: ${raw.bloodSugar} mg/dL\n- BMI: ${raw.bmi}\n- Heart Rate: ${raw.heartRate} bpm\n- Smoker: ${raw.smoker ? 'Yes' : 'No'}\n- Diabetic: ${raw.diabetic ? 'Yes' : 'No'}\n- Family History of Heart Disease: ${raw.familyHistory ? 'Yes' : 'No'}\n- AI Risk Score: ${Math.round(riskScore * 100)}% (${riskLevel} risk)\n\nProvide a cardiac risk assessment with:\n1. Risk Summary (2-3 sentences)\n2. Key Risk Factors\n3. Immediate Recommendations\n4. Lifestyle Modifications\n5. When to seek urgent care\n\nBe compassionate, clear, and medically accurate. Keep response under 400 words.`;

      const response = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }]
      });
      claudeReport = response.content[0].text;
    } catch (e) {
      claudeReport = generateLocalReport(raw, riskScore, riskLevel);
    }

    const prediction = await Prediction.create({
      user: req.userId,
      inputData: raw,
      riskScore,
      riskLevel,
      claudeReport
    });

    res.status(201).json({ success: true, data: { riskScore, riskLevel, claudeReport, id: prediction._id } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/predict/history
router.get('/history', auth, async (req, res) => {
  try {
    const predictions = await Prediction.find({ user: req.userId }).sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, data: predictions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/predict/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const prediction = await Prediction.findById(req.params.id);
    if (!prediction) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: prediction });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
