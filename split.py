import pandas as pd
from sklearn.model_selection import train_test_split

# Step 1️⃣: Load the encoded dataset
df = pd.read_csv("aphid_dataset.csv")

# Step 2️⃣: Separate features (X) and target (y)
X = df.drop('risk', axis=1)
y = df['risk']

# Step 3️⃣: Split into Train/Test sets (keep class balance with stratify)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)

# Step 4️⃣: Print results
print("✅ Dataset Split Completed!\n")
print(f"Training set size: {X_train.shape[0]} rows")
print(f"Testing set size:  {X_test.shape[0]} rows")

# Step 5️⃣: Check class distribution (balance check)
print("\n--- Class Distribution ---")
print("Training set:")
print(y_train.value_counts(normalize=True))
print("\nTesting set:")
print(y_test.value_counts(normalize=True))

# Step 6️⃣: Save the splits (optional, for model use later)
X_train.to_csv("X_train.csv", index=False)
X_test.to_csv("X_test.csv", index=False)
y_train.to_csv("y_train.csv", index=False)
y_test.to_csv("y_test.csv", index=False)
print("\n💾 Train/Test splits saved as CSV files.")
