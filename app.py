# Flask Backend for FarmAssist - app.py
# Connects your trained Random Forest model to the frontend

from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import pandas as pd
import pickle
import numpy as np
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes to allow frontend connections

# Global variable to store the trained model
model = None
feature_columns = None

def load_model():
    """Load the trained Random Forest model and feature columns"""
    global model, feature_columns
    
    try:
        # Load the saved model (you'll need to save it first - see save_model.py)
        with open('aphid_model.pkl', 'rb') as f:
            model = pickle.load(f)
        
        # Load feature columns to ensure correct input format
        if os.path.exists('feature_columns.pkl'):
            with open('feature_columns.pkl', 'rb') as f:
                feature_columns = pickle.load(f)
        else:
            # Default feature columns based on your frontend form
            feature_columns = ['temperature', 'humidity', 'rainfall', 'wind_speed', 'month']
            
        print("✅ Model loaded successfully!")
        print(f"📊 Model expects features: {feature_columns}")
        
    except FileNotFoundError:
        print("❌ Model file not found. Please train and save the model first.")
        print("💡 Run save_model.py to save your trained model.")
    except Exception as e:
        print(f"❌ Error loading model: {str(e)}")

def preprocess_input(data):
    """Preprocess the input data to match model training format"""
    try:
        # Create a DataFrame with the input data
        input_df = pd.DataFrame([data])
        
        # Ensure all required features are present
        for feature in feature_columns:
            if feature not in input_df.columns:
                if feature == 'wind_speed':
                    input_df['wind_speed'] = data.get('windSpeed', 0)
                else:
                    input_df[feature] = 0
        
        # Select only the features used in training
        input_df = input_df[feature_columns]
        
        # Convert data types
        for col in input_df.columns:
            input_df[col] = pd.to_numeric(input_df[col], errors='coerce')
        
        # Fill any NaN values with 0
        input_df = input_df.fillna(0)
        
        return input_df
        
    except Exception as e:
        print(f"❌ Error preprocessing input: {str(e)}")
        return None

@app.route('/')
def home():
    """Serve the main page (optional - you can serve your HTML files)"""
    return """
    <h1>🌿 FarmAssist API Server</h1>
    <p>Backend server is running successfully!</p>
    <p><strong>Available endpoints:</strong></p>
    <ul>
        <li><code>POST /predict</code> - Get aphid risk prediction</li>
        <li><code>GET /health</code> - Check server health</li>
        <li><code>GET /model-info</code> - Get model information</li>
    </ul>
    <p>Frontend URL: <a href="http://localhost:3000">http://localhost:3000</a></p>
    """

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'model_loaded': model is not None
    })

@app.route('/model-info', methods=['GET'])
def model_info():
    """Get information about the loaded model"""
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    return jsonify({
        'model_type': 'Random Forest Classifier',
        'features': feature_columns,
        'feature_count': len(feature_columns),
        'status': 'ready'
    })

@app.route('/predict', methods=['POST'])
def predict_risk():
    """Main prediction endpoint called by the frontend"""
    
    # Check if model is loaded
    if model is None:
        return jsonify({
            'error': 'Model not available',
            'message': 'Please train and save the model first'
        }), 500
    
    try:
        # Get JSON data from frontend
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        print(f"📥 Received prediction request: {data}")
        
        # Validate required fields
        required_fields = ['temperature', 'humidity', 'rainfall', 'windSpeed', 'month']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                'error': 'Missing required fields',
                'missing_fields': missing_fields
            }), 400
        
        # Preprocess the input data
        processed_data = preprocess_input(data)
        
        if processed_data is None:
            return jsonify({'error': 'Failed to process input data'}), 400
        
        # Make prediction
        prediction = model.predict(processed_data)[0]
        prediction_proba = model.predict_proba(processed_data)[0]
        
        # Get the confidence (probability of predicted class)
        confidence = float(max(prediction_proba)) * 100
        
        # Map prediction to risk level
        risk_mapping = {0: 'low', 1: 'medium', 2: 'high'}
        risk_level = risk_mapping.get(prediction, 'unknown')
        
        # Generate appropriate message based on prediction
        messages = {
            'low': f"Low aphid risk detected for {data.get('district', 'your area')}. Continue regular monitoring and maintain good crop hygiene practices.",
            'medium': f"Medium aphid risk in {data.get('district', 'your area')}. Monitor crops closely and prepare organic solutions like neem oil. Check plants daily for early signs of infestation.",
            'high': f"High aphid risk alert for {data.get('district', 'your area')}! Take immediate preventive action. Apply neem oil or organic pesticides within 24 hours. Inspect crops multiple times daily."
        }
        
        # Prepare response
        response = {
            'risk_level': risk_level,
            'message': messages.get(risk_level, 'Unable to determine risk level'),
            'confidence': round(confidence, 1),
            'district': data.get('district', 'Unknown'),
            'weather_conditions': {
                'temperature': data.get('temperature'),
                'humidity': data.get('humidity'),
                'rainfall': data.get('rainfall'),
                'wind_speed': data.get('windSpeed'),
                'month': data.get('month')
            },
            'timestamp': datetime.now().isoformat(),
            'model_version': '1.0'
        }
        
        print(f"📤 Sending prediction: {risk_level} risk with {confidence:.1f}% confidence")
        
        return jsonify(response)
        
    except Exception as e:
        print(f"❌ Prediction error: {str(e)}")
        return jsonify({
            'error': 'Prediction failed',
            'message': str(e)
        }), 500

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Load the model when the server starts
    load_model()
    
    # Run the Flask development server
    print("🚀 Starting FarmAssist Backend Server...")
    print("📡 Frontend should connect to: http://localhost:5000")
    print("🔍 API Documentation: http://localhost:5000")
    
    app.run(
        host='0.0.0.0',    # Allow connections from any IP
        port=5000,         # Default Flask port
        debug=True         # Enable debug mode for development
    )