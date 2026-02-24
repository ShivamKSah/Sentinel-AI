# Sentinel Health AI - Backend

AI-powered backend for voice risk prediction and clinical copilot automation.

## Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Install FFmpeg (Required for Whisper)

**Windows:**
- Download from: https://ffmpeg.org/download.html
- Add to PATH

**Linux/WSL:**
```bash
sudo apt update
sudo apt install ffmpeg
```

### 3. Download Training Dataset (Optional - for ML model)

Download UCI Parkinson's Voice Dataset:
```bash
mkdir -p ml/datasets
curl -o ml/datasets/parkinsons.data https://archive.ics.uci.edu/ml/machine-learning-databases/parkinsons/parkinsons.data
```

### 4. Train ML Model (Optional)

```bash
cd ml
python train_risk_model.py
```

This will create:
- `models/risk_model.pkl`
- `models/scaler.pkl`

### 5. Run Backend Server

```bash
# From backend directory
python main.py

# Or with uvicorn directly
uvicorn main:app --reload --port 8000
```

Backend will be available at: **http://localhost:8000**

## API Endpoints

### Health Check
- `GET /` - API status
- `GET /health` - Health check
- `GET /models/status` - Check which models are loaded

### Voice Risk Prediction
- `POST /predict-risk`
  - Upload: Audio file (wav, mp3, m4a)
  - Returns: `{ risk_score, risk_level, explanation }`

### Clinical Copilot
- `POST /transcribe-audio`
  - Upload: Consultation audio
  - Returns: `{ transcript }`

- `POST /generate-soap`
  - Body: `{ transcript: "..." }`
  - Returns: `{ soap_note, icd_suggestions, follow_up_actions }`

## Testing

### Test SOAP Generator (No installation needed)
```bash
cd nlp
python soap_generator.py
```

### Test with Sample Audio
```bash
# Test transcription (requires Whisper)
python nlp/whisper_transcribe.py sample.wav

# Test risk prediction (requires trained model)
python ml/predict_risk.py sample.wav
```

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Demo Mode

The API works in demo mode if models are not trained yet:
- Risk prediction returns simulated results
- SOAP generation works fully (no ML needed)
- Transcription requires Whisper installation

## Production Deployment

### Deploy to Render

1. Create `Dockerfile` (optional)
2. Push to GitHub
3. Create new Web Service on Render
4. Set build command: `pip install -r requirements.txt`
5. Set start command: `uvicorn main:app --host 0.0.0.0 --port 10000`

## Troubleshooting

**Issue:** Whisper not loading
- Install with: `pip install openai-whisper`
- May take time to download models on first run

**Issue:** Feature extraction fails
- Install: `pip install librosa soundfile`
- Install FFmpeg

**Issue:** Model not found
- Train model first: `python ml/train_risk_model.py`
- Or use demo mode (models are optional for testing)

## License

For academic and research purposes.
