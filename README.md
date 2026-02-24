# Sentinel Health AI 🏥

**Preventive AI for Early Health Risk Prediction + Clinical Copilot Automation**

> Building the future of preventive healthcare through AI-powered voice biomarkers and clinical workflow automation

## 🎯 Overview

Sentinel Health AI is a full-stack healthcare AI platform that provides:

1. **Early Health Risk Prediction** - Voice biomarker analysis for early abnormality detection
2. **Doctor Clinical Copilot** - Automated consultation transcription, SOAP notes, and ICD suggestions
3. **Modern Healthcare UI** - Startup-grade interface with 3D visualizations and animations

⚠️ **Important:** This is a screening and workflow tool. It does not provide medical diagnosis or replace doctors.

## ✨ Features

### Module 1: Patient Portal (Voice Risk Prediction)
- 🎤 Voice sample upload and recording
- 🧠 AI-powered voice biomarker extraction (MFCCs, pitch, energy, spectral features)
- 📊 Risk scoring (Low/Medium/High)
- 📈 Visual risk assessment display
- ⚡ Real-time analysis

### Module 2: Doctor Dashboard (Clinical Copilot)
- 🎙️ Consultation audio transcription using Whisper AI
- 📝 Automatic SOAP note generation
- 🏥 ICD-10 code suggestions
- ✅ Follow-up action checklist
- ✏️ Editable clinical notes

## 🏗️ Tech Stack

### Frontend
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS (custom design system)
- **3D Graphics:** Three.js + React Three Fiber
- **Animations:** Framer Motion
- **Charts:** Recharts
- **Icons:** Lucide React

### Backend
- **Framework:** FastAPI (Python)
- **ML Models:**
  - Voice Risk: Random Forest Classifier (scikit-learn)
  - Feature Extraction: Librosa
  - Transcription: OpenAI Whisper
  - NLP: Template-based SOAP generator with ICD mapping
- **Data:** UCI Parkinson's Voice Dataset

### Deployment
- **Frontend:** Vercel
- **Backend:** Render/Railway
- **Database:** PostgreSQL/Supabase (optional)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- FFmpeg (for audio processing)

### Frontend Setup

```bash
# Install dependencies
npm install

# Set environment variable
echo "VITE_API_URL=http://localhost:8000" > .env.local

# Run development server
npm run dev
```

Frontend will be available at: **http://localhost:3000**

### Backend Setup

```bash
# Navigate to backend
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Optional: Download dataset and train model
mkdir -p ml/datasets
curl -o ml/datasets/parkinsons.data https://archive.ics.uci.edu/ml/machine-learning-databases/parkinsons/parkinsons.data
python ml/train_risk_model.py

# Run backend server
python main.py
```

Backend will be available at: **http://localhost:8000**

API Documentation: **http://localhost:8000/docs**

## 📋 Project Structure

```
sentinel-health-ai/
├── frontend/
│   ├── components/
│   │   ├── sections/      # Landing page sections
│   │   ├── pages/         # Patient & Doctor portals
│   │   └── ui/            # Reusable components
│   ├── services/
│   │   └── api.ts         # API client
│   └── App.tsx            # Main app with routing
│
├── backend/
│   ├── main.py            # FastAPI server
│   ├── ml/                # ML models & training
│   │   ├── train_risk_model.py
│   │   ├── predict_risk.py
│   │   └── feature_extraction.py
│   ├── nlp/               # NLP & transcription
│   │   ├── whisper_transcribe.py
│   │   └── soap_generator.py
│   └── models/            # Saved model files
│
└── README.md
```

## 🔌 API Endpoints

### Health Check
- `GET /` - API status
- `GET /health` - Health check
- `GET /models/status` - Model availability

### Voice Risk Prediction
```bash
POST /predict-risk
Content-Type: multipart/form-data

{
  "file": <audio_file>
}

Response:
{
  "risk_score": 0.65,
  "risk_level": "Medium",
  "explanation": "Some abnormal voice patterns detected...",
  "confidence": 0.82
}
```

### Clinical Copilot
```bash
# Transcribe audio
POST /transcribe-audio
Content-Type: multipart/form-data
{
  "file": <audio_file>
}

# Generate SOAP notes
POST /generate-soap
Content-Type: application/json
{
  "transcript": "Patient reports..."
}

Response:
{
  "soap_note": "S: ...\nO: ...\nA: ...\nP: ...",
  "icd_suggestions": [...],
  "follow_up_actions": [...]
}
```

## 🎨 Features Demo

### Patient Portal
1. Upload voice sample
2. AI extracts biomarkers
3. View risk assessment
4. Get recommendations

### Doctor Dashboard
1. Upload consultation audio
2. Automatic transcription
3. Generate SOAP notes
4. Review ICD codes
5. Confirm follow-up actions

## 📊 ML Model Performance

**Voice Risk Model (Random Forest):**
- Dataset: UCI Parkinson's Voice (195 samples)
- Accuracy: ~85-90% (on test set)
- Features: 22 voice biomarkers
- Training time: ~30 seconds

**Transcription (Whisper Base):**
- Model: OpenAI Whisper (base)
- Languages: Multi-lingual
- Medical terminology: Good
- Processing: ~0.5x realtime

## 🚀 Deployment

### Frontend (Vercel)
```bash
# Connect GitHub repo
# Set environment: VITE_API_URL=<backend_url>
# Deploy
```

### Backend (Render)
```bash
# Build: pip install -r requirements.txt
# Start: uvicorn main:app --host 0.0.0.0 --port 10000
```

## ⚠️ Important Disclaimers

**Medical Disclaimer:**
- This is a screening tool for early risk detection only
- Does not provide medical diagnosis
- Does not recommend medications
- Designed to augment doctors, not replace them
- Consult healthcare professionals for medical evaluation

**Data Privacy:**
- No data is stored permanently (demo mode)
- Secure implementation required for production
- HIPAA compliance needed for medical use

## 📝 License

Academic and research purposes.

## 🤝 Contributing

This is a hackathon/research project. Contributions welcome for educational purposes.

## 👥 Team

Built for healthcare innovation hackathons and research.

## 📞 Support

For questions or issues, please open a GitHub issue.

---

**Sentinel Health AI** — Building the future of preventive healthcare through AI. 🚀
