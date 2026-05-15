import pandas as pd
import numpy as np
import seaborn as sns
import matplotlib.pyplot as plt

# --- Load dataset ---
df = pd.read_csv("realistic_aphid_dataset.csv")

print("=== 1️⃣ Basic Info ===")
print(df.info())
print("\n=== 2️⃣ Statistical Summary ===")
print(df.describe())

print("\n=== 3️⃣ Check for Missing Values ===")
print(df.isnull().sum())

# --- 4️⃣ Risk distribution ---
print("\n=== 4️⃣ Risk Distribution ===")
print(df['risk'].value_counts())

# --- 5️⃣ District distribution ---
print("\n=== 5️⃣ District Distribution ===")
print(df['district'].value_counts())

# --- 6️⃣ Check for negative or extreme values ---
numeric_cols = ['temperature','humidity','rainfall','wind_speed','historical_infestation_level','aphid_growth']

for col in numeric_cols:
    print(f"\n--- Checking {col} ---")
    print(df[col].describe())
    # Clip negative rainfall to 0
    if col == 'rainfall':
        df[col] = df[col].clip(lower=0)
    # Visualize boxplot
    plt.figure(figsize=(6,3))
    sns.boxplot(x=df[col])
    plt.title(f'Boxplot of {col}')
    plt.show()

# --- 7️⃣ Feature distributions ---
for col in numeric_cols:
    plt.figure(figsize=(6,3))
    sns.histplot(df[col], bins=20, kde=True)
    plt.title(f'Distribution of {col}')
    plt.show()

# --- 8️⃣ Correlation heatmap ---
plt.figure(figsize=(10,6))
corr = df[numeric_cols].corr()
sns.heatmap(corr, annot=True, cmap='coolwarm', fmt=".2f")
plt.title("Correlation Heatmap")
plt.show()

# --- 9️⃣ Risk vs Aphid Growth consistency ---
print("\n=== 9️⃣ Aphid Growth by Risk Category ===")
print(df.groupby('risk')['aphid_growth'].describe())

plt.figure(figsize=(6,4))
sns.boxplot(x='risk', y='aphid_growth', data=df, palette='RdYlGn')
plt.title("Aphid Growth by Risk Category")
plt.show()

# --- 10️⃣ Check categorical consistency ---
print("\n=== 10️⃣ Unique Districts ===")
print(df['district'].unique())

# --- 11️⃣ Monthly check ---
print("\n=== 11️⃣ Rows per Month ===")
print(df['month'].value_counts())

# Optional: Monthly average aphid growth
plt.figure(figsize=(8,5))
sns.lineplot(x='month', y='aphid_growth', data=df.groupby('month')['aphid_growth'].mean().reset_index(), marker='o')
plt.title("Average Aphid Growth per Month")
plt.show()

print("\n✅ Dataset checks completed successfully!")
