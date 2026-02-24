@echo off
echo ======================================
echo Sentinel Health AI - Backend Server
echo ======================================
echo.

cd /d "%~dp0"

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH
    echo Please install Python 3.9+ from https://www.python.org/
    pause
    exit /b 1
)

echo [1/3] Checking dependencies...
echo.

REM Check if requirements are installed
pip show fastapi >nul 2>&1
if errorlevel 1 (
    echo Dependencies not installed. Installing now...
    pip install -r requirements.txt
    echo.
)

echo [2/3] Checking models...
if exist "models\risk_model.pkl" (
    echo ✓ Risk model found
) else (
    echo ⚠ Risk model not trained. Backend will run in demo mode.
    echo   To train: cd ml ^&^& python train_risk_model.py
)

if exist "models\scaler.pkl" (
    echo ✓ Scaler found
) else (
    echo ⚠ Scaler not found. Backend will run in demo mode.
)

echo.
echo [3/3] Starting FastAPI server...
echo.
echo Backend will be available at: http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo ======================================
echo.

REM Start the server
python main.py

pause
