import pandas as pd
import numpy as np
import os
from datetime import datetime, timedelta

def generate_synthetic_dataset(num_records=5000, output_path="ml/datasets/earth_intelligence_dataset.csv"):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    np.random.seed(42)
    
    # 1. Generate core features
    latitudes = np.random.uniform(-60.0, 75.0, num_records)
    longitudes = np.random.uniform(-180.0, 180.0, num_records)
    
    # Random dates over the last 2 years
    base_date = datetime(2024, 1, 1)
    dates = [base_date + timedelta(days=int(np.random.randint(0, 730))) for _ in range(num_records)]
    
    months = [d.month for d in dates]
    seasons = []
    for d, lat in zip(dates, latitudes):
        m = d.month
        if lat >= 0: # Northern Hemisphere
            if m in [12, 1, 2]: seasons.append('winter')
            elif m in [3, 4, 5]: seasons.append('spring')
            elif m in [6, 7, 8]: seasons.append('summer')
            else: seasons.append('autumn')
        else: # Southern Hemisphere
            if m in [12, 1, 2]: seasons.append('summer')
            elif m in [3, 4, 5]: seasons.append('autumn')
            elif m in [6, 7, 8]: seasons.append('winter')
            else: seasons.append('spring')
            
    # Environmental parameters
    # Temperature generally higher near the equator and in summer
    temperatures = []
    for lat, season in zip(latitudes, seasons):
        base_temp = 30.0 - abs(lat) * 0.4
        if season == 'summer': base_temp += 8.0
        elif season == 'winter': base_temp -= 8.0
        temperatures.append(np.random.normal(base_temp, 5.0))
        
    temperatures = np.clip(temperatures, -20.0, 48.0)
    
    # Humidity generally inversely correlated with temperature
    humidities = []
    for temp in temperatures:
        base_hum = 80.0 - (temp - 10) * 1.8
        humidities.append(np.random.normal(base_hum, 10.0))
    humidities = np.clip(humidities, 5.0, 100.0)
    
    # Other weather elements
    pressures = np.random.normal(1013.0, 8.0, num_records)
    wind_speeds = np.random.exponential(12.0, num_records) + 2.0
    wind_speeds = np.clip(wind_speeds, 0.0, 75.0)
    
    rainfalls = np.random.choice([0.0, 0.0, 0.0, 0.0, 1.2, 5.4, 18.0], num_records, p=[0.6, 0.15, 0.1, 0.05, 0.05, 0.03, 0.02]) * np.random.uniform(0.5, 2.0, num_records)
    cloud_covers = np.random.uniform(0.0, 100.0, num_records)
    
    # High temperature and low humidity correlates with less clouds and rain
    for i in range(num_records):
        if temperatures[i] > 32 and humidities[i] < 30:
            cloud_covers[i] = max(0.0, np.random.normal(10.0, 10.0))
            rainfalls[i] = 0.0
            
    elevations = np.random.exponential(250.0, num_records) + 5.0
    elevations = np.clip(elevations, 0.0, 4500.0)
    
    ndvis = np.random.uniform(-0.1, 0.9, num_records)
    
    # Historical events
    prev_7d = np.random.poisson(0.4, num_records)
    prev_30d = prev_7d + np.random.poisson(1.5, num_records)
    prev_90d = prev_30d + np.random.poisson(4.0, num_records)
    
    # 2. Determine Wildfire Target (Risk Label)
    # Target is 1 if there is a wildfire occurrence in these conditions.
    # Wildfires require: high temp, low humidity, strong wind, no rain, high NDVI (vegetation fuel)
    targets = []
    for i in range(num_records):
        # Calculate risk score between 0 and 1
        t_score = (temperatures[i] - 15) / 33  # 0 to 1 range (approx)
        h_score = (100 - humidities[i]) / 95    # 0 to 1 range
        w_score = wind_speeds[i] / 50          # 0 to 1 range
        r_score = 1.0 if rainfalls[i] == 0.0 else 0.0
        n_score = max(0, ndvis[i])             # 0 to 0.9 range
        p_score = min(3, prev_30d[i]) / 3      # 0 to 1 range
        
        risk = 0.35 * t_score + 0.30 * h_score + 0.15 * w_score + 0.10 * r_score + 0.08 * n_score + 0.02 * p_score
        
        # Add some noise
        prob = 1.0 / (1.0 + np.exp(-12.0 * (risk - 0.58))) # Sigmoid activation
        targets.append(1 if np.random.rand() < prob else 0)
        
    # 3. Create DataFrame and export
    df = pd.DataFrame({
        "latitude": latitudes,
        "longitude": longitudes,
        "date": [d.strftime("%Y-%m-%d") for d in dates],
        "temperature": np.round(temperatures, 1),
        "humidity": np.round(humidities, 0).astype(int),
        "pressure": np.round(pressures, 0).astype(int),
        "wind_speed": np.round(wind_speeds, 1),
        "rainfall": np.round(rainfalls, 2),
        "cloud_cover": np.round(cloud_covers, 0).astype(int),
        "elevation": np.round(elevations, 0).astype(int),
        "ndvi": np.round(ndvis, 2),
        "previous_events_7d": prev_7d,
        "previous_events_30d": prev_30d,
        "previous_events_90d": prev_90d,
        "season": seasons,
        "month": months,
        "target": targets
    })
    
    df.to_csv(output_path, index=False)
    print(f"Synthetic training dataset generated at: {output_path} ({num_records} records, {sum(targets)} positive instances)")

if __name__ == "__main__":
    generate_synthetic_dataset()
