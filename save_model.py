# save_model.py - Save your trained Random Forest model for Flask backend

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import pickle

# === Step 1: Train and Save Your Model ===

# Load your training data
X_train = pd.read_csv("X_train.csv")
X_test = pd.read_csv("X_test.csv") 
y_train = pd.read_csv("y_train.csv").squeeze()
y_test = pd.read_csv("y_test.csv").squeeze()

print("📊 Training data shape:", X_train.shape)
print("🎯 Target classes:", y_train.unique())

# Initialize and train the Random Forest model
rf = RandomForestClassifier(
    n_estimators=200,
    random_state=42,
    class_weight='balanced'
)

print("🔄 Training Random Forest model...")
rf.fit(X_train, y_train)

# Test the model
y_pred = rf.predict(X_test)
from sklearn.metrics import accuracy_score
accuracy = accuracy_score(y_test, y_pred)
print(f"✅ Model accuracy: {accuracy:.3f}")

# === Step 2: Save the Model and Feature Columns ===

# Save the trained model
with open('aphid_model.pkl', 'wb') as f:
    pickle.dump(rf, f)

# Save the feature columns for consistent input processing
feature_columns = list(X_train.columns)
with open('feature_columns.pkl', 'wb') as f:
    pickle.dump(feature_columns, f)

print("💾 Model saved as 'aphid_model.pkl'")
print("📋 Feature columns saved as 'feature_columns.pkl'")
print(f"🔍 Features used: {feature_columns}")

# === Step 3: Test the Saved Model (Optional) ===

# Load and test the saved model
print("\n🧪 Testing saved model...")
with open('aphid_model.pkl', 'rb') as f:
    loaded_model = pickle.load(f)

with open('feature_columns.pkl', 'rb') as f:
    loaded_features = pickle.load(f)

# Test prediction with sample data
sample_data = {
    'temperature': 25.0,
    'humidity': 75.0, 
    'rainfall': 10.0,
    'wind_speed': 5.0,
    'month': 6
}

# Create DataFrame with sample data
sample_df = pd.DataFrame([sample_data])

# Ensure columns match training features
sample_df = sample_df.reindex(columns=loaded_features, fill_value=0)

# Make prediction
test_prediction = loaded_model.predict(sample_df)[0]
test_proba = loaded_model.predict_proba(sample_df)[0]

risk_mapping = {0: 'Low', 1: 'Medium', 2: 'High'}
predicted_risk = risk_mapping.get(test_prediction, 'Unknown')
confidence = max(test_proba) * 100

print(f"🎯 Sample prediction: {predicted_risk} risk ({confidence:.1f}% confidence)")
print("✅ Model ready for Flask backend!")

# === Step 4: Create Requirements File ===
requirements_content = """flask==2.3.3
flask-cors==4.0.0
pandas==2.0.3
scikit-learn==1.3.0
numpy==1.24.3
pickle5==0.0.12
"""

with open('requirements.txt', 'w') as f:
    f.write(requirements_content)

print("📦 Requirements.txt created for easy installation")
print("\n🚀 Next steps:")
print("1. Run this script: python save_model.py")
print("2. Install requirements: pip install -r requirements.txt") 
print("3. Start Flask server: python app.py")
print("4. Update frontend to use: http://localhost:5000/predict")