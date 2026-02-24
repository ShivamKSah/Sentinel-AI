"""
Voice Risk Model Training Script

Trains a machine learning model to predict health risks from voice biomarkers
using the UCI Parkinson's Voice Dataset.

Dataset: https://archive.ics.uci.edu/ml/datasets/parkinsons
"""

import pandas as pd
import numpy as np
from pathlib import Path

try:
    from sklearn.model_selection import train_test_split
    from sklearn.preprocessing import StandardScaler
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
    import joblib
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False
    print("❌ scikit-learn not installed. Run: pip install scikit-learn")
    exit(1)

# ====================================
# Configuration
# ====================================

DATASET_PATH = Path("datasets/parkinsons.data")
MODEL_OUTPUT_PATH = Path("../models/risk_model.pkl")
SCALER_OUTPUT_PATH = Path("../models/scaler.pkl")

# ====================================
# 1. Load Dataset
# ====================================

print("="*60)
print("SENTINEL HEALTH AI - Voice Risk Model Training")
print("="*60)

if not DATASET_PATH.exists():
    print(f"\n❌ Dataset not found at: {DATASET_PATH}")
    print("\n📥 Download Instructions:")
    print("1. Go to: https://archive.ics.uci.edu/ml/datasets/parkinsons")
    print("2. Download 'parkinsons.data'")
    print("3. Place it in: backend/ml/datasets/parkinsons.data")
    print("\nAlternatively, download directly:")
    print("curl -o datasets/parkinsons.data https://archive.ics.uci.edu/ml/machine-learning-databases/parkinsons/parkinsons.data")
    exit(1)

print(f"\n📂 Loading dataset from: {DATASET_PATH}")
df = pd.read_csv(DATASET_PATH)

print(f"✅ Dataset loaded successfully!")
print(f"   Rows: {len(df)}")
print(f"   Columns: {len(df.columns)}")
print(f"\n📊 First few rows:")
print(df.head())

# ====================================
# 2. Prepare Features & Labels
# ====================================

print("\n" + "="*60)
print("Preparing Features & Labels")
print("="*60)

# Drop name column (not useful for prediction)
X = df.drop(["name", "status"], axis=1)

# Target label: status (0 = healthy, 1 = Parkinson's/abnormal)
y = df["status"]

print(f"\n📊 Features shape: {X.shape}")
print(f"📊 Labels shape: {y.shape}")
print(f"📊 Class distribution:")
print(f"   Healthy (0): {sum(y == 0)}")
print(f"   Abnormal (1): {sum(y == 1)}")

# ====================================
# 3. Train-Test Split
# ====================================

print("\n" + "="*60)
print("Splitting Data (80% train, 20% test)")
print("="*60)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, 
    test_size=0.2, 
    random_state=42,
    stratify=y  # Keep class balance
)

print(f"✅ Training samples: {len(X_train)}")
print(f"✅ Testing samples: {len(X_test)}")

# ====================================
# 4. Feature Scaling
# ====================================

print("\n" + "="*60)
print("Scaling Features")
print("="*60)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

print("✅ Features scaled using StandardScaler")

# ====================================
# 5. Train Risk Model
# ====================================

print("\n" + "="*60)
print("Training Random Forest Classifier")
print("="*60)

model = RandomForestClassifier(
    n_estimators=200,      # Number of trees
    max_depth=10,          # Prevent overfitting
    min_samples_split=5,   # Prevent overfitting
    random_state=42,
    n_jobs=-1              # Use all CPU cores
)

print("⏳ Training model...")
model.fit(X_train_scaled, y_train)
print("✅ Model training completed!")

# ====================================
# 6. Evaluate Model
# ====================================

print("\n" + "="*60)
print("Model Evaluation")
print("="*60)

# Predictions
y_pred = model.predict(X_test_scaled)

# Accuracy
accuracy = accuracy_score(y_test, y_pred)
print(f"\n🎯 Accuracy: {accuracy:.2%}")

# Classification Report
print("\n📊 Classification Report:")
print(classification_report(y_test, y_pred, target_names=["Healthy", "Abnormal"]))

# Confusion Matrix
print("📊 Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))

# Feature Importance (top 10)
feature_importance = pd.DataFrame({
    'feature': X.columns,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)

print("\n📊 Top 10 Important Features:")
print(feature_importance.head(10))

# ====================================
# 7. Save Model & Scaler
# ====================================

print("\n" + "="*60)
print("Saving Model Files")
print("="*60)

# Create models directory if it doesn't exist
MODEL_OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)

# Save model
joblib.dump(model, MODEL_OUTPUT_PATH)
print(f"✅ Model saved to: {MODEL_OUTPUT_PATH}")

# Save scaler
joblib.dump(scaler, SCALER_OUTPUT_PATH)
print(f"✅ Scaler saved to: {SCALER_OUTPUT_PATH}")

# ====================================
# 8. Test Prediction
# ====================================

print("\n" + "="*60)
print("Testing Prediction")
print("="*60)

# Test with first sample
sample = X_test_scaled[0].reshape(1, -1)
prediction = model.predict(sample)[0]
probability = model.predict_proba(sample)[0]

print(f"\n🧪 Sample Test:")
print(f"   Prediction: {'Abnormal' if prediction == 1 else 'Healthy'}")
print(f"   Confidence: {max(probability):.2%}")
print(f"   Risk Score: {probability[1]:.3f}")

# ====================================
# Done!
# ====================================

print("\n" + "="*60)
print("✅ TRAINING COMPLETE!")
print("="*60)
print("\n🚀 Next Steps:")
print("1. Model is ready for use in FastAPI")
print("2. Run backend: python main.py")
print("3. Test endpoint: POST /predict-risk")
print("\n")
