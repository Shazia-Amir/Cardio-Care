const brain = require('brain.js');
const fs = require('fs');
const path = require('path');

console.log('🧠 Training CARDIO CARE ML Model...\n');

const trainingData = [
  // LOW RISK samples
  { input: { age:0.10, bp_systolic:0.20, bp_diastolic:0.20, cholesterol:0.15, bloodSugar:0.10, bmi:0.30, heartRate:0.35, smoker:0, diabetic:0, familyHistory:0 }, output: { risk: 0.05 } },
  { input: { age:0.15, bp_systolic:0.25, bp_diastolic:0.25, cholesterol:0.20, bloodSugar:0.15, bmi:0.35, heartRate:0.40, smoker:0, diabetic:0, familyHistory:0 }, output: { risk: 0.08 } },
  { input: { age:0.20, bp_systolic:0.30, bp_diastolic:0.30, cholesterol:0.25, bloodSugar:0.20, bmi:0.40, heartRate:0.40, smoker:0, diabetic:0, familyHistory:0 }, output: { risk: 0.10 } },
  { input: { age:0.25, bp_systolic:0.28, bp_diastolic:0.28, cholesterol:0.22, bloodSugar:0.18, bmi:0.38, heartRate:0.42, smoker:0, diabetic:0, familyHistory:0 }, output: { risk: 0.12 } },
  { input: { age:0.20, bp_systolic:0.35, bp_diastolic:0.30, cholesterol:0.30, bloodSugar:0.20, bmi:0.45, heartRate:0.45, smoker:0, diabetic:0, familyHistory:0 }, output: { risk: 0.15 } },
  { input: { age:0.30, bp_systolic:0.32, bp_diastolic:0.30, cholesterol:0.28, bloodSugar:0.22, bmi:0.40, heartRate:0.42, smoker:0, diabetic:0, familyHistory:0 }, output: { risk: 0.18 } },
  { input: { age:0.35, bp_systolic:0.35, bp_diastolic:0.32, cholesterol:0.30, bloodSugar:0.25, bmi:0.42, heartRate:0.44, smoker:0, diabetic:0, familyHistory:0 }, output: { risk: 0.20 } },
  { input: { age:0.25, bp_systolic:0.30, bp_diastolic:0.28, cholesterol:0.28, bloodSugar:0.22, bmi:0.38, heartRate:0.40, smoker:0, diabetic:0, familyHistory:1 }, output: { risk: 0.22 } },
  // MEDIUM RISK samples
  { input: { age:0.40, bp_systolic:0.45, bp_diastolic:0.45, cholesterol:0.45, bloodSugar:0.35, bmi:0.55, heartRate:0.50, smoker:0, diabetic:0, familyHistory:1 }, output: { risk: 0.40 } },
  { input: { age:0.45, bp_systolic:0.50, bp_diastolic:0.48, cholesterol:0.50, bloodSugar:0.40, bmi:0.58, heartRate:0.52, smoker:1, diabetic:0, familyHistory:0 }, output: { risk: 0.45 } },
  { input: { age:0.50, bp_systolic:0.55, bp_diastolic:0.52, cholesterol:0.52, bloodSugar:0.45, bmi:0.60, heartRate:0.54, smoker:0, diabetic:1, familyHistory:0 }, output: { risk: 0.50 } },
  { input: { age:0.45, bp_systolic:0.52, bp_diastolic:0.50, cholesterol:0.48, bloodSugar:0.50, bmi:0.62, heartRate:0.55, smoker:1, diabetic:0, familyHistory:1 }, output: { risk: 0.55 } },
  { input: { age:0.55, bp_systolic:0.58, bp_diastolic:0.55, cholesterol:0.55, bloodSugar:0.48, bmi:0.62, heartRate:0.56, smoker:0, diabetic:1, familyHistory:1 }, output: { risk: 0.58 } },
  { input: { age:0.50, bp_systolic:0.55, bp_diastolic:0.52, cholesterol:0.55, bloodSugar:0.52, bmi:0.65, heartRate:0.58, smoker:1, diabetic:1, familyHistory:0 }, output: { risk: 0.60 } },
  { input: { age:0.60, bp_systolic:0.60, bp_diastolic:0.58, cholesterol:0.58, bloodSugar:0.55, bmi:0.65, heartRate:0.58, smoker:1, diabetic:0, familyHistory:1 }, output: { risk: 0.62 } },
  // HIGH RISK samples
  { input: { age:0.70, bp_systolic:0.70, bp_diastolic:0.68, cholesterol:0.70, bloodSugar:0.65, bmi:0.72, heartRate:0.65, smoker:1, diabetic:1, familyHistory:1 }, output: { risk: 0.80 } },
  { input: { age:0.75, bp_systolic:0.75, bp_diastolic:0.72, cholesterol:0.75, bloodSugar:0.70, bmi:0.75, heartRate:0.68, smoker:1, diabetic:1, familyHistory:1 }, output: { risk: 0.85 } },
  { input: { age:0.80, bp_systolic:0.80, bp_diastolic:0.78, cholesterol:0.80, bloodSugar:0.75, bmi:0.78, heartRate:0.70, smoker:1, diabetic:1, familyHistory:1 }, output: { risk: 0.90 } },
  { input: { age:0.85, bp_systolic:0.85, bp_diastolic:0.82, cholesterol:0.85, bloodSugar:0.80, bmi:0.82, heartRate:0.72, smoker:1, diabetic:1, familyHistory:1 }, output: { risk: 0.93 } },
  { input: { age:0.90, bp_systolic:0.90, bp_diastolic:0.88, cholesterol:0.90, bloodSugar:0.85, bmi:0.85, heartRate:0.75, smoker:1, diabetic:1, familyHistory:1 }, output: { risk: 0.97 } },
  { input: { age:0.65, bp_systolic:0.72, bp_diastolic:0.70, cholesterol:0.72, bloodSugar:0.68, bmi:0.70, heartRate:0.62, smoker:1, diabetic:1, familyHistory:1 }, output: { risk: 0.78 } },
  { input: { age:0.70, bp_systolic:0.78, bp_diastolic:0.75, cholesterol:0.75, bloodSugar:0.72, bmi:0.75, heartRate:0.66, smoker:1, diabetic:0, familyHistory:1 }, output: { risk: 0.75 } },
  { input: { age:0.60, bp_systolic:0.75, bp_diastolic:0.72, cholesterol:0.78, bloodSugar:0.70, bmi:0.72, heartRate:0.64, smoker:0, diabetic:1, familyHistory:1 }, output: { risk: 0.72 } },
];

const net = new brain.NeuralNetwork({
  hiddenLayers: [16, 8, 4],
  activation: 'sigmoid',
  learningRate: 0.01
});

net.train(trainingData, {
  iterations: 10000,
  errorThresh: 0.005,
  log: true,
  logPeriod: 2000
});

const modelDir = path.join(__dirname);
if (!fs.existsSync(modelDir)) fs.mkdirSync(modelDir, { recursive: true });
fs.writeFileSync(path.join(modelDir, 'model.json'), JSON.stringify(net.toJSON()));

console.log('\n✅ Model trained and saved to ml/model.json');
console.log('🚀 You can now start the server with: npm run dev\n');
