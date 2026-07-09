import os
import sqlite3
import json
from datetime import datetime
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import GridSearchCV, train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix

def compute_spatial_temporal_density(df, days, radius=2.5):
    """
    Computes count of prior wildfire occurrences within a spatial radius (in degrees)
    and a temporal window (in days) prior to each observation's date.
    """
    counts = []
    dates = pd.to_datetime(df['date'])
    for i, row in df.iterrows():
        row_date = dates.loc[i]
        lat = row['latitude']
        lng = row['longitude']
        
        start_window = row_date - pd.Timedelta(days=days)
        
        # Count other wildfires that happened in the preceding days within the radius
        mask = (
            (df['event_type'] == 'wildfire') &
            (df.index != i) &
            (dates < row_date) &
            (dates >= start_window) &
            (np.abs(df['latitude'] - lat) <= radius) &
            (np.abs(df['longitude'] - lng) <= radius)
        )
        counts.append(int(mask.sum()))
    return counts

def train_wildfire_model():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    ml_root = os.path.dirname(script_dir)
    project_root = os.path.dirname(ml_root)
    db_path = os.path.join(project_root, "backend", "sqlite.db")
    
    print(f"[Training] Connecting to database at {db_path}...")
    if not os.path.exists(db_path):
        raise FileNotFoundError(f"SQLite database not found at {db_path}. Run the backend server first to harvest GDACS data.")
        
    conn = sqlite3.connect(db_path)
    
    # Query events & enrichments
    query = """
    SELECT 
      e.id,
      e.date,
      e.country,
      e.latitude,
      e.longitude,
      e.event_type,
      e.severity,
      en.temperature,
      en.humidity,
      en.pressure,
      en.wind_speed,
      en.rainfall,
      en.cloud_cover,
      en.terrain_elevation,
      en.ndvi,
      en.population_density,
      en.distance_to_water
    FROM events e
    JOIN enrichments en ON e.id = en.event_id
    """
    df = pd.read_sql_query(query, conn)
    conn.close()
    
    initial_shape = df.shape
    print(f"[Training] Loaded {initial_shape[0]} raw records from database.")
    
    # ------------------ DATA CLEANING & VALIDATION ------------------
    # 1. Remove duplicates
    df.drop_duplicates(subset=["id"], inplace=True)
    deduped_shape = df.shape
    
    # 2. Validate latitude & longitude bounds
    df = df[(df['latitude'] >= -90.0) & (df['latitude'] <= 90.0)]
    df = df[(df['longitude'] >= -180.0) & (df['longitude'] <= 180.0)]
    
    # 3. Clip impossible weather / environmental values to valid ranges
    # Temperature range: -80 to 60 C
    df = df[(df['temperature'] >= -80.0) & (df['temperature'] <= 60.0) | df['temperature'].isna()]
    # Humidity: 0 to 100%
    df = df[(df['humidity'] >= 0) & (df['humidity'] <= 100) | df['humidity'].isna()]
    # Pressure: 800 to 1100 hPa
    df = df[(df['pressure'] >= 800) & (df['pressure'] <= 1100) | df['pressure'].isna()]
    # Wind speed: 0 to 250 km/h
    df = df[(df['wind_speed'] >= 0.0) & (df['wind_speed'] <= 250.0) | df['wind_speed'].isna()]
    # Rainfall: 0 to 1000 mm
    df = df[(df['rainfall'] >= 0.0) & (df['rainfall'] <= 1000.0) | df['rainfall'].isna()]
    # Cloud Cover: 0 to 100%
    df = df[(df['cloud_cover'] >= 0) & (df['cloud_cover'] <= 100) | df['cloud_cover'].isna()]
    # NDVI: -1.0 to 1.0
    df = df[(df['ndvi'] >= -1.0) & (df['ndvi'] <= 1.0) | df['ndvi'].isna()]
    
    # 4. Handle missing values (fill numerical columns with median)
    numeric_cols = [
        'temperature', 'humidity', 'pressure', 'wind_speed', 'rainfall', 
        'cloud_cover', 'terrain_elevation', 'ndvi', 'population_density', 'distance_to_water'
    ]
    for col in numeric_cols:
        if df[col].isna().sum() > 0:
            median_val = df[col].median()
            df[col].fillna(median_val, inplace=True)
            
    cleaned_shape = df.shape
    
    # ------------------ FEATURE ENGINEERING ------------------
    # 5. Extract month & season
    dates = pd.to_datetime(df['date'])
    df['month'] = dates.dt.month
    
    def get_season(row):
        m = row['month']
        lat = row['latitude']
        if lat >= 0: # Northern Hemisphere
            if m in [12, 1, 2]: return 'winter'
            elif m in [3, 4, 5]: return 'spring'
            elif m in [6, 7, 8]: return 'summer'
            else: return 'autumn'
        else: # Southern Hemisphere
            if m in [12, 1, 2]: return 'summer'
            elif m in [3, 4, 5]: return 'autumn'
            elif m in [6, 7, 8]: return 'winter'
            else: return 'spring'
            
    df['season'] = df.apply(get_season, axis=1)
    season_map = {'spring': 0, 'summer': 1, 'autumn': 2, 'winter': 3}
    df['season_encoded'] = df['season'].map(season_map).fillna(-1).astype(int)
    
    # 6. Compute spatial-temporal wildfire density count features
    print("[Training] Computing spatial-temporal prior event densities...")
    df['previous_events_7d'] = compute_spatial_temporal_density(df, days=7)
    df['previous_events_30d'] = compute_spatial_temporal_density(df, days=30)
    df['previous_events_90d'] = compute_spatial_temporal_density(df, days=90)
    
    # Define target: 1 if wildfire, 0 otherwise
    df['target'] = (df['event_type'] == 'wildfire').astype(int)
    
    # 7. Save Cleaned & Engineered Dataset
    dataset_out_path = os.path.join(ml_root, "datasets", "earth_intelligence_dataset.csv")
    os.makedirs(os.path.dirname(dataset_out_path), exist_ok=True)
    df.to_csv(dataset_out_path, index=False)
    print(f"[Training] Dataset exported to: {dataset_out_path}")
    
    # ------------------ MODEL TRAINING ------------------
    feature_cols = [
        "latitude", "longitude", "temperature", "humidity", "pressure", 
        "wind_speed", "rainfall", "cloud_cover", "elevation", "ndvi", 
        "previous_events_7d", "previous_events_30d", "previous_events_90d",
        "month", "season_encoded"
    ]
    # Rename elevation column mapping for compatibility
    df.rename(columns={'terrain_elevation': 'elevation'}, inplace=True)
    
    X = df[feature_cols]
    y = df["target"]
    
    # Train/Test Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    
    # Hyperparameter search using GridSearchCV
    print("[Training] Initializing Hyperparameter Search (GridSearchCV)...")
    param_grid = {
        'n_estimators': [50, 100, 150],
        'max_depth': [6, 10, 14, None],
        'min_samples_split': [2, 5, 10],
        'class_weight': ['balanced', None]
    }
    
    grid = GridSearchCV(
        estimator=RandomForestClassifier(random_state=42),
        param_grid=param_grid,
        cv=5,
        scoring='f1',
        n_jobs=-1
    )
    grid.fit(X_train, y_train)
    
    best_model = grid.best_estimator_
    print(f"[Training] Grid Search Best Params: {grid.best_params_}")
    
    # Cross Validation with best model
    cv_scores = cross_val_score(best_model, X_train, y_train, cv=5, scoring='accuracy')
    mean_cv = float(np.mean(cv_scores))
    
    # Evaluate on Test Set
    y_pred = best_model.predict(X_test)
    y_prob = best_model.predict_proba(X_test)[:, 1]
    
    accuracy = float(accuracy_score(y_test, y_pred))
    precision = float(precision_score(y_test, y_pred, zero_division=0))
    recall = float(recall_score(y_test, y_pred, zero_division=0))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    roc_auc = float(roc_auc_score(y_test, y_prob))
    cm = confusion_matrix(y_test, y_pred).tolist()
    
    # Global Feature Importances
    importances = best_model.feature_importances_
    sorted_importances = sorted(
        zip(feature_cols, importances), 
        key=lambda x: x[1], 
        reverse=True
    )
    feature_importance_dict = {name: float(imp) for name, imp in sorted_importances}
    
    # Preprocessing Report Details
    preprocessing_report = {
        "initial_row_count": initial_shape[0],
        "deduplicated_row_count": deduped_shape[0],
        "validation_cleaned_row_count": cleaned_shape[0],
        "removed_count": initial_shape[0] - cleaned_shape[0],
        "positive_target_count": int(df['target'].sum()),
        "negative_target_count": int((df['target'] == 0).sum())
    }
    
    # Export Report & Model
    model_dir = os.path.join(ml_root, "models", "wildfire")
    os.makedirs(model_dir, exist_ok=True)
    
    # Save Model
    model_path = os.path.join(model_dir, "random_forest.pkl")
    joblib.dump(best_model, model_path)
    print(f"[Training] Model saved to: {model_path}")
    
    # Save Report JSON
    report = {
        "metrics": {
            "accuracy": round(accuracy, 4),
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(roc_auc, 4),
            "cv_accuracy_mean": round(mean_cv, 4)
        },
        "confusion_matrix": cm,
        "feature_importances": feature_importance_dict,
        "hyperparameters": grid.best_params_,
        "dataset_size": cleaned_shape[0],
        "training_date": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        "feature_list": feature_cols,
        "preprocessing_report": preprocessing_report
    }
    
    report_path = os.path.join(model_dir, "report.json")
    with open(report_path, "w") as f:
        json.dump(report, f, indent=2)
    print(f"[Training] Report saved to: {report_path}")
    
    print("[Training] Real Earth Data Pipeline completed.")
    print(json.dumps(report["metrics"], indent=2))

if __name__ == "__main__":
    train_wildfire_model()
