"""
Voice Feature Extraction Module

Extracts voice biomarkers from audio files for health risk prediction:
- MFCCs (Mel-frequency cepstral coefficients)
- Pitch/Fundamental Frequency
- Energy features
- Spectral features
"""

import numpy as np

try:
    import librosa
    LIBROSA_AVAILABLE = True
except ImportError:
    LIBROSA_AVAILABLE = False
    print("⚠️  Librosa not installed. Install with: pip install librosa")


def extract_voice_features(audio_path: str) -> np.ndarray:
    """
    Extract comprehensive voice biomarkers from audio file.
    
    Features extracted:
    - MFCC (13 coefficients)
    - Pitch statistics
    - Energy statistics
    - Spectral features
    
    Args:
        audio_path: Path to audio file (.wav, .mp3, etc.)
    
    Returns:
        numpy array of features (compatible with ML model)
    
    Raises:
        ImportError: If librosa is not installed
        Exception: If feature extraction fails
    """
    
    if not LIBROSA_AVAILABLE:
        raise ImportError("Librosa is not installed. Install with: pip install librosa")
    
    try:
        # Load audio file
        y, sr = librosa.load(audio_path, sr=None, duration=30)  # Use first 30 seconds
        
        # =====================================
        # 1. MFCC Features (primary biomarker)
        # =====================================
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        mfcc_mean = np.mean(mfcc, axis=1)
        mfcc_std = np.std(mfcc, axis=1)
        
        # =====================================
        # 2. Pitch/F0 Features
        # =====================================
        pitches, magnitudes = librosa.piptrack(y=y, sr=sr)
        pitch_values = pitches[pitches > 0]
        
        if len(pitch_values) > 0:
            pitch_mean = np.mean(pitch_values)
            pitch_std = np.std(pitch_values)
        else:
            pitch_mean = 0
            pitch_std = 0
        
        # =====================================
        # 3. Energy/RMS Features
        # =====================================
        rms = librosa.feature.rms(y=y)
        energy_mean = np.mean(rms)
        energy_std = np.std(rms)
        
        # =====================================
        # 4. Spectral Features
        # =====================================
        spectral_centroid = librosa.feature.spectral_centroid(y=y, sr=sr)
        spectral_centroid_mean = np.mean(spectral_centroid)
        
        spectral_rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr)
        spectral_rolloff_mean = np.mean(spectral_rolloff)
        
        # =====================================
        # 5. Zero Crossing Rate (voice quality)
        # =====================================
        zcr = librosa.feature.zero_crossing_rate(y)
        zcr_mean = np.mean(zcr)
        
        # =====================================
        # Combine all features
        # =====================================
        features = np.hstack([
            mfcc_mean,              # 13 features
            mfcc_std,               # 13 features
            pitch_mean,             # 1 feature
            pitch_std,              # 1 feature
            energy_mean,            # 1 feature
            energy_std,             # 1 feature
            spectral_centroid_mean, # 1 feature
            spectral_rolloff_mean,  # 1 feature
            zcr_mean                # 1 feature
        ])
        
        # Reshape for ML model input
        return features.reshape(1, -1)
        
    except Exception as e:
        raise Exception(f"Feature extraction failed: {str(e)}")


def extract_simple_features(audio_path: str) -> np.ndarray:
    """
    Simplified feature extraction (faster, fewer features).
    Use this for quick demos or limited compute.
    
    Returns 22 features (matching Parkinson's dataset structure)
    """
    
    if not LIBROSA_AVAILABLE:
        raise ImportError("Librosa not available")
    
    try:
        y, sr = librosa.load(audio_path, sr=None, duration=10)
        
        # Basic features only
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=20)
        mfcc_mean = np.mean(mfcc, axis=1)
        
        rms = librosa.feature.rms(y=y)
        energy = np.mean(rms)
        
        zcr = librosa.feature.zero_crossing_rate(y)
        zcr_mean = np.mean(zcr)
        
        features = np.hstack([mfcc_mean, energy, zcr_mean])
        
        return features.reshape(1, -1)
        
    except Exception as e:
        raise Exception(f"Simple feature extraction failed: {str(e)}")


# ====================================
# Test Function
# ====================================

if __name__ == "__main__":
    import sys
    
    print("Voice Feature Extraction Module")
    print("=" * 50)
    print(f"Librosa available: {LIBROSA_AVAILABLE}")
    
    if len(sys.argv) > 1:
        audio_file = sys.argv[1]
        print(f"\nExtracting features from: {audio_file}")
        
        try:
            features = extract_voice_features(audio_file)
            print(f"✅ Extracted {features.shape[1]} features")
            print(f"Feature vector shape: {features.shape}")
            print(f"Sample values: {features[0][:5]}")
        except Exception as e:
            print(f"❌ Error: {e}")
    else:
        print("\nUsage: python feature_extraction.py <audio_file>")
