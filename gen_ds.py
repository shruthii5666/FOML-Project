import pandas as pd
import numpy as np
import random

# --- Tamil Nadu districts ---
districts = [
    "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli",
    "Salem", "Dindigul", "Thanjavur", "Tirunelveli"
]

# Data container
data = []

# Generate 150 rows per district (≈1200 total)
for district in districts:
    for _ in range(150):
        month = random.randint(1, 12)

        # Climate-based weather patterns (approximate)
        if month in [6, 7, 8, 9]:  # Monsoon
            temperature = np.random.normal(29, 2)
            humidity = np.random.normal(75, 5)
            rainfall = np.random.normal(180, 60)
        elif month in [3, 4, 5]:  # Summer
            temperature = np.random.normal(34, 2)
            humidity = np.random.normal(60, 5)
            rainfall = np.random.normal(40, 20)
        else:  # Winter / Dry
            temperature = np.random.normal(26, 2)
            humidity = np.random.normal(65, 5)
            rainfall = np.random.normal(50, 30)

        # Wind speed (varies less seasonally)
        wind_speed = np.random.normal(12, 3)

        # Historical infestation pattern (district + month based)
        base_infestation = {
            "Chennai": 0.7, "Coimbatore": 0.8, "Madurai": 0.75,
            "Tiruchirappalli": 0.7, "Salem": 0.65, "Dindigul": 0.72,
            "Thanjavur": 0.78, "Tirunelveli": 0.8
        }[district]
        seasonal_factor = 0.9 if month in [6, 7, 8] else (0.7 if month in [3, 4, 5] else 0.6)
        historical_infestation_level = base_infestation * seasonal_factor

        # --- Aphid Growth Model (Adjusted for High Risk) ---
        temp_effect = np.exp(-((temperature - 28) ** 2) / (2 * 4 ** 2))
        humidity_effect = humidity / 100
        rain_effect = np.exp(-rainfall / 120)
        wind_effect = np.exp(-wind_speed / 25)

        # Adjusted weights and boost to allow High risk
        aphid_growth = (0.7 * temp_effect +
                        0.2 * humidity_effect +
                        0.1 * rain_effect +
                        0.1 * wind_effect)
        aphid_growth *= (historical_infestation_level + 0.3)  # boost to reach higher values

        # Add small random noise
        aphid_growth += np.random.normal(0, 0.05)
        aphid_growth = np.clip(aphid_growth, 0, 1)

        # Risk categorization
        if aphid_growth < 0.33:
            risk = "Low"
        elif aphid_growth < 0.66:
            risk = "Medium"
        else:
            risk = "High"

        # Add row to dataset
        data.append({
            "district": district,
            "month": month,
            "temperature": round(temperature, 2),
            "humidity": round(humidity, 2),
            "rainfall": round(rainfall, 2),
            "wind_speed": round(wind_speed, 2),
            "historical_infestation_level": round(historical_infestation_level, 2),
            "aphid_growth": round(aphid_growth, 3),
            "risk": risk
        })

# Convert to DataFrame
df = pd.DataFrame(data)

# Check distribution of risk categories
print(df['risk'].value_counts())

# Save dataset
df.to_csv("realistic_aphid_dataset.csv", index=False)
print("\n✅ Dataset saved as 'realistic_aphid_dataset.csv'")
