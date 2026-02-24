from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
from pathlib import Path

app = FastAPI(
    title="Sentinel Health AI API",
    description="Preventive AI for Early Health Risk Prediction + Clinical Copilot Automation",
    version="1.0.0"
)

# CORS Configuration - Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure temp directory exists
TEMP_DIR = Path("temp")
TEMP_DIR.mkdir(exist_ok=True)

# ============================================
# Request/Response Models
# ============================================

class TranscriptRequest(BaseModel):
    transcript: str

class HealthInfo(BaseModel):
    age: int = None
    gender: str = None
    symptoms: str = None

# ============================================
# Health Check Endpoint
# ============================================

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "Sentinel Health AI",
        "version": "1.0.0",
        "modules": ["risk-prediction", "clinical-copilot"]
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

# ============================================
# MODULE 1: Voice Risk Prediction
# ============================================

@app.post("/predict-risk")
async def predict_voice_risk(
    file: UploadFile = File(...),
):
    """
    Endpoint: Voice Risk Prediction
    
    Accepts audio file, extracts voice biomarkers,
    and returns risk assessment.
    
    Returns:
    - risk_score: 0.0 to 1.0
    - risk_level: Low / Medium / High
    - explanation: Brief description
    """
    
    try:
        # Save uploaded audio temporarily
        file_path = TEMP_DIR / f"voice_{file.filename}"
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Import ML prediction module
        try:
            from ml.predict_risk import predict_risk
            result = predict_risk(str(file_path))
        except ImportError:
            # Fallback for demo if model not trained yet
            result = {
                "risk_score": 0.45,
                "risk_level": "Medium",
                "explanation": "Voice analysis complete. Moderate patterns detected. (Demo mode - train model for real predictions)"
            }
        
        # Clean up temp file
        if file_path.exists():
            os.remove(file_path)
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

# ============================================
# MODULE 2: Clinical Copilot - Transcription
# ============================================

@app.post("/transcribe-audio")
async def transcribe_consultation(file: UploadFile = File(...)):
    """
    Endpoint: Audio Transcription
    
    Converts doctor-patient consultation audio to text
    using Whisper AI.
    
    Returns:
    - transcript: Full text transcription
    """
    
    try:
        # Save uploaded audio temporarily
        file_path = TEMP_DIR / f"consult_{file.filename}"
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Import Whisper transcription module
        try:
            from nlp.whisper_transcribe import transcribe_audio
            transcript = transcribe_audio(str(file_path))
        except ImportError:
            # Fallback demo transcript
            transcript = "Patient reports chest pain and mild fever for 3 days. Blood pressure is slightly elevated. Doctor recommends chest X-ray and follow-up in 3 days. (Demo mode - install Whisper for real transcriptions)"
        
        # Clean up temp file
        if file_path.exists():
            os.remove(file_path)
        
        return {"transcript": transcript}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription error: {str(e)}")

# ============================================
# MODULE 2: Clinical Copilot - SOAP Generation
# ============================================

@app.post("/generate-soap")
async def generate_soap_notes(request: TranscriptRequest):
    """
    Endpoint: SOAP Note Generation
    
    Converts consultation transcript into structured
    SOAP notes with ICD suggestions and follow-up actions.
    
    Returns:
    - soap_note: Formatted SOAP note
    - icd_suggestions: Array of ICD codes
    - follow_up_actions: Checklist items
    """
    
    try:
        from nlp.soap_generator import generate_soap_note
        result = generate_soap_note(request.transcript)
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"SOAP generation error: {str(e)}")

# ============================================
# MODULE 3: Report Generation & Persistence
# ============================================

import json
from datetime import datetime
import uuid
from fastapi.staticfiles import StaticFiles

# Simple persistence (File-based JSON DB)
DB_FILE = Path("database.json")

if not DB_FILE.exists():
    with open(DB_FILE, "w") as f:
        json.dump({"consultations": [], "reports": []}, f)

# Mount reports directory for download
REPORTS_DIR = Path("temp/reports")
REPORTS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/reports", StaticFiles(directory="temp/reports"), name="reports")

class ReportRequest(BaseModel):
    patientId: str
    patientName: str
    doctorName: str
    transcript: str
    soapNote: str
    diagnosis: str
    prescription: list
    labTests: list
    followUpDate: str

@app.post("/generate-report")
async def generate_final_report(request: ReportRequest):
    """
    Endpoint: Final Report Generation
    
    Generates a PDF report, saves it, and updates the patient history.
    """
    try:
        report_id = str(uuid.uuid4())
        created_at = datetime.now().isoformat()
        
        # 1. Create Report Data Structure
        report_data = {
            "id": report_id,
            "created_at": created_at,
            "patient_id": request.patientId,
            "patient_name": request.patientName,
            "doctor_name": request.doctorName,
            "summary": request.diagnosis, # Using diagnosis as high-level summary
            "soap_note": request.soapNote,
            "prescription": request.prescription,
            "lab_tests": request.labTests,
            "follow_up": request.followUpDate,
            "status": "Finalized",
            "pdf_url": f"http://localhost:8000/reports/{report_id}.pdf"
        }
        
        # 2. Save to "Database" (JSON File)
        with open(DB_FILE, "r") as f:
            db = json.load(f)
            
        db["reports"].append(report_data)
        
        with open(DB_FILE, "w") as f:
            json.dump(db, f, indent=2)
            
        # 3. Generate PDF
        try:
            from services.pdf_service import generate_pdf_report
            generate_pdf_report(report_data)
        except Exception as e:
            print("PDF Gen Error:", e)
            # Continue even if PDF fails, so data is saved
        
        return {
            "success": True,
            "report_id": report_id,
            "pdf_url": report_data["pdf_url"],
            "message": "Report generated and archived successfully"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Report generation error: {str(e)}")

@app.get("/patient-history/{patient_id}")
async def get_patient_history(patient_id: str):
    """
    Endpoint: Get Patient History
    """
    try:
        with open(DB_FILE, "r") as f:
            db = json.load(f)
            
        patient_reports = [r for r in db["reports"] if r["patient_id"] == patient_id]
        # Sort by latest first
        patient_reports.sort(key=lambda x: x["created_at"], reverse=True)
            
        return {"history": patient_reports}
        
    except Exception as e:
        return {"history": []}

@app.get("/doctor/all-reports")
async def get_all_reports():
    """
    Endpoint: Get All Reports (Doctor View)
    """
    try:
        with open(DB_FILE, "r") as f:
            db = json.load(f)
            
        reports = db["reports"]
        # Sort by latest first
        reports.sort(key=lambda x: x["created_at"], reverse=True)
            
        return {"reports": reports}
        
    except Exception as e:
        return {"reports": []}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
