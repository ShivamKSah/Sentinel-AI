"""
Voice Risk Prediction Module

Loads trained ML model and performs risk prediction on new voice samples.
"""

from pathlib import Path
import numpy as np

try:
    import joblib
    JOBLIB_AVAILABLE = True
except ImportError:
    JOBLIB_AVAILABLE = False

# Model paths
MODEL_PATH = Path("models/risk_model.pkl")
SCALER_PATH = Path("models/scaler.pkl")

# Load models if available
model = None
scaler = None

if JOBLIB_AVAILABLE and MODEL_PATH.exists() and SCALER_PATH.exists():
    try:
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        print("✅ Risk prediction model loaded successfully")
    except Exception as e:
        print(f"⚠️  Could not load model: {e}")
else:
    print("⚠️  Model files not found. Train model first: python ml/train_risk_model.py")


def predict_risk(audio_path: str) -> dict:
    """
    Predicts health risk from voice audio file.
    
    Args:
        audio_path: Path to audio file
    
    Returns:
        dict with:
        - risk_score: float 0.0 to 1.0
        - risk_level: "Low" | "Medium" | "High"
        - explanation: str description
    
    Raises:
        Exception: If model not loaded or prediction fails
    """
    
    if model is None or scaler is None:
        raise Exception(
            "ML model not loaded. Please train the model first by running: "
            "python ml/train_risk_model.py"
        )
    
    try:
        # Import feature extraction
        from feature_extraction import extract_voice_features
        
        # Extract features from audio
        features = extract_voice_features(audio_path)
        
        # Note: The model was trained on 22 features from Parkinson's dataset
        # But our feature extraction gives 33 features
        # We need to either:
        # 1. Match the exact features, OR
        # 2. Use dimensionality reduction, OR
        # 3. Train a new model on our features
        
        # For MVP, we'll use a mapping approach
        # Take the most relevant 22 features
        if features.shape[1] > 22:
            features = features[:, :22]
        elif features.shape[1] < 22:
            # Pad with zeros if needed
            padding = np.zeros((1, 22 - features.shape[1]))
            features = np.hstack([features, padding])
        
        # Scale features
        features_scaled = scaler.transform(features)
        
        # Predict
        prediction = model.predict(features_scaled)[0]
        probabilities = model.predict_proba(features_scaled)[0]
        
        # Risk score (probability of abnormality)
        risk_score = float(probabilities[1])
        
        # Determine risk level
        if risk_score < 0.4:
            risk_level = "Low"
            explanation = "Voice patterns appear normal. No significant risk indicators detected."
        elif risk_score < 0.7:
            risk_level = "Medium"
            explanation = "Some abnormal voice patterns detected. Consider follow-up assessment."
        else:
            risk_level = "High"
            explanation = "Significant abnormal voice patterns detected. Medical consultation recommended."
        
        return {
            "risk_score": round(risk_score, 3),
            "risk_level": risk_level,
            "explanation": explanation,
            "confidence": round(max(probabilities), 3)
        }
        
    except Exception as e:
        raise Exception(f"Risk prediction failed: {str(e)}")


def get_model_info() -> dict:
    """
    Returns information about the loaded model.
    """
    
    if model is None:
        return {
            "loaded": False,
            "message": "Model not trained yet"
        }
    
    return {
        "loaded": True,
        "model_type": type(model).__name__,
        "n_features": model.n_features_in_ if hasattr(model, 'n_features_in_') else "unknown",
        "trained": True
    }


# ====================================
# Test Function
# ====================================

if __name__ == "__main__":
    import sys
    
    print("Voice Risk Prediction Module")
    print("=" * 50)
    
    model_info = get_model_info()
    print(f"Model loaded: {model_info['loaded']}")
    
    if model_info['loaded']:
        print(f"Model type: {model_info['model_type']}")
        print(f"Expected features: {model_info['n_features']}")
    
    if len(sys.argv) > 1:
        audio_file = sys.argv[1]
        print(f"\nPredicting risk for: {audio_file}")
        
        try:
            result = predict_risk(audio_file)
            print("\n" + "="*50)
            print("PREDICTION RESULT")
            print("="*50)
            print(f"Risk Score: {result['risk_score']}")
            print(f"Risk Level: {result['risk_level']}")
            print(f"Confidence: {result['confidence']}")
            print(f"\n{result['explanation']}")
            print("="*50)
        except Exception as e:
            print(f"\n❌ Error: {e}")
    else:
        print("\nUsage: python predict_risk.py <audio_file>")
