---
description: Complete implementation workflow for Sentinel Health AI platform
---

# Sentinel Health AI - Complete Implementation Plan

## Project Overview
Transform the current landing page into a fully functional healthcare AI platform with:
- Early Health Risk Prediction (voice biomarkers + vitals)
- Doctor Clinical Copilot (audio → SOAP notes + ICD codes)
- Full-stack architecture with ML pipelines

## Phase 1: Project Structure Setup

### 1.1 Create Backend Directory Structure
```
backend/
├── main.py                    # FastAPI main server
├── requirements.txt           # Python dependencies
├── models/                    # Saved ML models (.pkl files)
│   ├── risk_model.pkl
│   └── scaler.pkl
├── ml/                        # ML training & inference
│   ├── train_risk_model.py
│   ├── predict_risk.py
│   ├── feature_extraction.py
│   └── datasets/
│       └── parkinsons.data
├── nlp/                       # NLP & Whisper modules
│   ├── whisper_transcribe.py
│   └── soap_generator.py
└── temp/                      # Temporary file storage
```

### 1.2 Update Frontend Structure
```
frontend/ (current directory)
├── src/
│   ├── pages/
│   │   ├── PatientPortal.tsx   # Voice risk prediction
│   │   └── DoctorDashboard.tsx # Consultation copilot
│   ├── services/
│   │   └── api.ts              # API client
│   └── components/
│       ├── VoiceRecorder.tsx
│       ├── RiskDisplay.tsx
│       └── SOAPEditor.tsx
```

## Phase 2: Backend Development

### 2.1 Setup FastAPI Backend
// turbo
- Create `backend/` directory
- Install Python dependencies
- Create main.py with CORS enabled

### 2.2 Implement ML Risk Model
- Download UCI Parkinson's dataset
- Train Random Forest classifier
- Save model and scaler as .pkl files
- Create prediction endpoint

### 2.3 Integrate Whisper Transcription
- Install OpenAI Whisper
- Create transcription module
- Add `/transcribe-audio` endpoint

### 2.4 Build SOAP Generator
- Create SOAP note generator with ICD mapping
- Add `/generate-soap` endpoint
- Implement follow-up action extraction

## Phase 3: Frontend Development

### 3.1 Create API Service Layer
- Setup Axios instance
- Configure environment variables
- Create API methods for all endpoints

### 3.2 Build Patient Portal
- Voice recording component
- File upload functionality
- Risk score visualization
- Risk level indicators (Low/Medium/High)

### 3.3 Build Doctor Dashboard
- Audio upload for consultations
- Real-time transcription display
- SOAP note editor
- ICD code suggestions
- Follow-up checklist

### 3.4 Update Navigation
- Add routing to Patient/Doctor portals
- Update navbar with portal links
- Create portal selection page

## Phase 4: Integration & Testing

### 4.1 Connect Frontend to Backend
- Test voice risk prediction flow
- Test consultation transcription flow
- Test SOAP generation flow

### 4.2 Add Disclaimers
- Add medical disclaimer to all pages
- Add "not a replacement for doctors" messaging
- Add "screening tool only" warnings

## Phase 5: Deployment Preparation

### 5.1 Backend Deployment (Render)
- Create Dockerfile (optional)
- Configure environment variables
- Deploy to Render

### 5.2 Frontend Deployment (Vercel)
- Configure build settings
- Add API URL environment variable
- Deploy to Vercel

### 5.3 Database Setup (Optional for MVP)
- Create Supabase project
- Define schema for consultations
- Connect backend to database

## Success Criteria

✅ Voice recording + risk prediction working
✅ Audio transcription working
✅ SOAP note generation working
✅ Professional UI with animations
✅ All disclaimers present
✅ Deployed and accessible via URL
✅ Demo-ready for judges

## Estimated Timeline

- Phase 1: 2 hours
- Phase 2: 4 hours
- Phase 3: 4 hours
- Phase 4: 2 hours
- Phase 5: 2 hours

**Total: ~14 hours for complete MVP**

## Notes

- Start with base Whisper model (best balance of speed/accuracy)
- Use template-based SOAP generation for reliability
- Focus on demo-ability over perfection
- Ensure all medical disclaimers are prominent
