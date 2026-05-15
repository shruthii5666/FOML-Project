import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.metrics import accuracy_score
import numpy as np

print("\n🔍 === Step 1: Checking for Correlation Leakage ===")

# Load encoded dataset
df = pd.read_csv("aphid_dataset.csv")

# Compute correlation matrix
corr = df.corr(numeric_only=True)['risk'].sort_values(ascending=False)
print("\nFeature correlations with 'risk':\n")
print(corr)

# Check for possible leakage
strong_corr = corr[abs(corr) > 0.9]
if len(strong_corr) > 1:
    print("\n⚠️ Warning: Possible data leakage detected! Highly correlated features found:")
    print(strong_corr)
else:
    print("\n✅ No strong correlations (>0.9) found. Safe to proceed.")

# ---------------------------------------------------------
print("\n🤖 === Step 2: Testing with a Simpler Model (Logistic Regression) ===")

# Load your train/test splits
X_train = pd.read_csv("X_train.csv")
X_test = pd.read_csv("X_test.csv")
y_train = pd.read_csv("y_train.csv").values.ravel()
y_test = pd.read_csv("y_test.csv").values.ravel()

# Train Logistic Regression
logreg = LogisticRegression(max_iter=2000)
logreg.fit(X_train, y_train)
y_pred_lr = logreg.predict(X_test)

# Evaluate
logreg_acc = accuracy_score(y_test, y_pred_lr)
print(f"\nLogistic Regression Accuracy: {logreg_acc:.4f}")

if logreg_acc > 0.95:
    print("⚠️ Very high accuracy — could still be leakage or overly simple dataset.")
else:
    print("✅ Reasonable accuracy — likely no leakage.")

# ---------------------------------------------------------
print("\n🧠 === Step 3: Cross-Validation with Random Forest ===")

rf = RandomForestClassifier(random_state=42)
scores = cross_val_score(rf, X_train, y_train, cv=5)

print("\nCross-Validation Scores (5 folds):", np.round(scores, 4))
print("Average CV Accuracy:", round(scores.mean(), 4))

if scores.mean() > 0.95:
    print("⚠️ Consistently very high accuracy — check for simplicity or leakage.")
else:
    print("✅ Accuracy looks realistic and consistent across folds.")

print("\n🏁 Validation completed successfully!")
