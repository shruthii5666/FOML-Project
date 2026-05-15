import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Load dataset
df = pd.read_csv("aphid_dataset.csv")

# --- 1️⃣ Basic Dataset Overview ---
print("=== Dataset Info ===")
print(df.info())

print("\n=== Statistical Summary ===")
print(df.describe())

print("\n=== Risk Value Counts ===")
print(df['risk'].value_counts())

print("\n=== District-wise Risk Counts ===")
print(df.groupby('district')['risk'].value_counts().unstack().fillna(0))

# --- 2️⃣ Visualizations ---

sns.set(style="whitegrid")

# 2a. Distribution of Aphid Growth
plt.figure(figsize=(8,5))
sns.histplot(df['aphid_growth'], bins=20, kde=True, color='green')
plt.title("Distribution of Aphid Growth")
plt.xlabel("Aphid Growth")
plt.ylabel("Count")
plt.show()

# 2b. Risk Levels Count
plt.figure(figsize=(6,4))
sns.countplot(x='risk', data=df, palette='RdYlGn')
plt.title("Count of Risk Levels")
plt.show()

# 2c. Aphid Growth vs Temperature, colored by Risk
plt.figure(figsize=(8,6))
sns.scatterplot(x='temperature', y='aphid_growth', hue='risk', data=df, palette='RdYlGn', alpha=0.7)
plt.title("Aphid Growth vs Temperature")
plt.show()

# 2d. Correlation Heatmap
plt.figure(figsize=(10,8))
corr = df[['temperature','humidity','rainfall','wind_speed','historical_infestation_level','aphid_growth']].corr()
sns.heatmap(corr, annot=True, cmap='coolwarm', fmt=".2f")
plt.title("Feature Correlation Heatmap")
plt.show()

# 2e. Monthly Aphid Growth Trend per District
plt.figure(figsize=(12,6))
sns.lineplot(x='month', y='aphid_growth', hue='district', data=df, ci=None, marker='o')
plt.title("Monthly Aphid Growth Trend by District")
plt.xlabel("Month")
plt.ylabel("Average Aphid Growth")
plt.show()

# 2f. Boxplot of Aphid Growth per Risk Category
plt.figure(figsize=(8,5))
sns.boxplot(x='risk', y='aphid_growth', data=df, palette='RdYlGn')
plt.title("Aphid Growth by Risk Category")
plt.show()
