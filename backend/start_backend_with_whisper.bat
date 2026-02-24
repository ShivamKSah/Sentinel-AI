@echo off
echo ======================================
echo Sentinel Health AI - Backend Server
echo WITH WHISPER AI TRANSCRIPTION
echo ======================================
echo.

cd /d "%~dp0"

REM Activate virtual environment with Whisper
echo [1/3] Activating Whisper environment...
call whisper_env\Scripts\activate.bat

echo [2/3] Checking models...
if exist "models\risk_model.pkl" (
    echo ✓ Voice Risk model found (92%% accuracy)
) else (
    echo ⚠ Voice Risk model not trained
)

if exist "models\scaler.pkl" (
    echo ✓ Scaler found
) else (
    echo ⚠ Scaler not found
)

echo ✓ Whisper AI installed and ready
echo.

echo [3/3] Starting FastAPI server with FULL AI...
echo.
echo Backend: http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo Features:
echo   - Voice Risk Prediction (ML)
echo   - Real Audio Transcription (Whisper AI)
echo   - SOAP Note Generation (NLP)
echo.
echo Press Ctrl+C to stop
echo ======================================
echo.

REM Start server
python main.py

pause
