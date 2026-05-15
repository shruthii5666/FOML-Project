# === Random Forest Classifier for Aphid Risk Prediction ===

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns

# Step 1️⃣: Load train/test data
X_train = pd.read_csv("X_train.csv")
X_test = pd.read_csv("X_test.csv")
y_train = pd.read_csv("y_train.csv").squeeze()  # Convert from DataFrame to Series
y_test = pd.read_csv("y_test.csv").squeeze()

# Step 2️⃣: Initialize and train model
rf = RandomForestClassifier(
    n_estimators=200, 
    random_state=42,
    class_weight='balanced'
)
rf.fit(X_train, y_train)

# Step 3️⃣: Make predictions
y_pred = rf.predict(X_test)

# Step 4️⃣: Evaluate
print("✅ Model Evaluation Results\n")
print("Accuracy:", accuracy_score(y_test, y_pred))
print("\nClassification Report:\n", classification_report(y_test, y_pred))
print("\nConfusion Matrix:")
cm = confusion_matrix(y_test, y_pred)
sns.heatmap(cm, annot=True, fmt='d', cmap='Greens')
plt.title("Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.show()

# Step 5️⃣: Feature Importance
importances = pd.Series(rf.feature_importances_, index=X_train.columns)
importances = importances.sort_values(ascending=False)

plt.figure(figsize=(10,6))
sns.barplot(x=importances, y=importances.index)
plt.title("Feature Importance (Aphid Risk Prediction)")
plt.xlabel("Importance Score")
plt.ylabel("Feature")
plt.show()


