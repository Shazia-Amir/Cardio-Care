# 🫀 CARDIO CARE — Cardiac Intelligence Platform

A full-stack cardiac health management application with AI-powered risk prediction, Claude AI consultation, 3D heart visualization, and smart appointment booking.

---

## 🚀 Quick Setup (5 Minutes)

### 1. Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Anthropic API key (optional — app works without it)

### 2. Install Dependencies
```bash
cd cardio-care
npm install
```

### 3. Configure Environment
Edit `.env` file:
```
MONGO_URI=mongodb://localhost:27017/cardio_care
JWT_SECRET=your_strong_secret_here
CLAUDE_API_KEY=sk-ant-api03-YOUR-KEY   # Get from console.anthropic.com
```

### 4. Train ML Model
```bash
npm run train
```

### 5. Seed Doctors Data
```bash
node seeds/doctors.js
```

### 6. Start Server
```bash
npm run dev       # Development (with auto-restart)
npm start         # Production
```

### 7. Open App
```
http://localhost:3000
```

---

## 📁 Project Structure

```
cardio-care/
├── server.js              # Express entry point
├── .env                   # Environment variables
├── config/db.js           # MongoDB connection
├── models/                # Mongoose schemas (6 collections)
├── routes/                # API routes (7 route files)
├── middleware/            # Auth, error handler, upload
├── ml/trainModel.js       # Brain.js ML training script
├── seeds/doctors.js       # Sample doctor data
└── public/                # Frontend (11 HTML pages)
    ├── index.html         # Landing page
    ├── login.html         # Authentication
    ├── register.html      # Registration
    ├── dashboard.html     # Main dashboard
    ├── heart3d.html       # 3D beating heart
    ├── doctors.html       # Doctor listing
    ├── appointment.html   # Chatbot booking
    ├── healthlog.html     # Health data logging
    ├── prediction.html    # AI risk prediction
    ├── consultation.html  # Claude AI chat
    ├── profile.html       # User profile
    ├── css/global.css     # Design system
    ├── css/chatbot.css    # Chatbot styles
    └── js/                # Frontend JavaScript
```

---

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login & get JWT |
| GET | /api/auth/me | Get current user |
| GET | /api/user/profile | User profile |
| PUT | /api/user/profile | Update profile |
| GET | /api/doctors | List all doctors |
| POST | /api/appointments | Book appointment |
| GET | /api/appointments | My appointments |
| POST | /api/health | Log health record |
| GET | /api/health/latest | Latest record |
| POST | /api/predict | AI risk prediction |
| GET | /api/predict/history | Past predictions |
| POST | /api/chat | Claude AI chat |
| GET | /api/chat/history | Chat history |

---

## 🧠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcryptjs |
| AI Consultation | Claude API (claude-sonnet-4) |
| ML Risk Model | brain.js neural network |
| 3D Heart | Three.js |
| Charts | Chart.js |
| Email | Nodemailer |
| File Upload | Multer |

---

## 💡 Features

- 🫀 **3D Beating Heart** — Three.js animated heart, color-coded by risk level
- 🧠 **AI Risk Prediction** — brain.js ML model + Claude AI report
- 🤖 **Claude AI Consultation** — 24/7 cardiac health chat with patient context
- 📅 **Smart Appointment Booking** — 8-step chatbot flow
- 📊 **Health Tracking** — BP, sugar, cholesterol, heart rate with charts
- 👨‍⚕️ **Doctor Directory** — Filter by specialty, book instantly
- 🔒 **Secure Auth** — JWT authentication with bcrypt password hashing
- 📱 **Responsive Design** — Works on mobile and desktop

---

## ⚠️ Important Notes

1. **Claude API** — Without API key, the app uses intelligent fallback responses
2. **Brain.js model** — Run `npm run train` before first server start
3. **MongoDB** — Must be running before starting the server
4. **Emergency** — This app is for guidance only. For emergencies, call **1122** (Pakistan)

---

## 🏥 Medical Disclaimer

CARDIO CARE provides health guidance and AI-powered risk assessment for educational purposes only. It is NOT a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified cardiologist for medical decisions.

---

Built with ♥ for better cardiac health management.
