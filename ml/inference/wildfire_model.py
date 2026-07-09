import os
import joblib
import pandas as pd
from typing import Dict, Any
from .base_model import BaseRiskModel

class WildfireRiskModel(BaseRiskModel):
    def __init__(self, model_dir: str = None):
        if model_dir is None:
            # Resolve absolute path relative to the ml/ root directory
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            self.model_path = os.path.join(base_dir, "models", "wildfire", "random_forest.pkl")
        else:
            self.model_path = os.path.join(model_dir, "random_forest.pkl")
        self._model = None
        
        # Load the model if it exists
        if os.path.exists(self.model_path):
            self.load_model()
            
    def load_model(self):
        print(f"[Wildfire Model] Loading model from {self.model_path}...")
        self._model = joblib.load(self.model_path)

    @property
    def hazard_name(self) -> str:
        return "Wildfire"

    def predict(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        if self._model is None:
            # Try to load again just in case
            if os.path.exists(self.model_path):
                self.load_model()
            else:
                raise RuntimeError("Wildfire model not trained or file missing.")

        # 1. Preprocess input
        season_map = {'spring': 0, 'summer': 1, 'autumn': 2, 'winter': 3}
        season = input_data.get("season", "summer").lower()
        season_encoded = season_map.get(season, -1)

        # Prepare DataFrame in exact feature order used during training
        feature_cols = [
            "latitude", "longitude", "temperature", "humidity", "pressure", 
            "wind_speed", "rainfall", "cloud_cover", "elevation", "ndvi", 
            "previous_events_7d", "previous_events_30d", "previous_events_90d",
            "month", "season_encoded"
        ]
        
        row = {
            "latitude": input_data["latitude"],
            "longitude": input_data["longitude"],
            "temperature": input_data["temperature"],
            "humidity": input_data["humidity"],
            "pressure": input_data["pressure"],
            "wind_speed": input_data["wind_speed"],
            "rainfall": input_data["rainfall"],
            "cloud_cover": input_data["cloud_cover"],
            "elevation": input_data["elevation"],
            "ndvi": input_data["ndvi"],
            "previous_events_7d": input_data["previous_events_7d"],
            "previous_events_30d": input_data["previous_events_30d"],
            "previous_events_90d": input_data["previous_events_90d"],
            "month": input_data["month"],
            "season_encoded": season_encoded
        }
        
        df_in = pd.DataFrame([row])[feature_cols]

        # 2. Inference
        prob = float(self._model.predict_proba(df_in)[0][1])

        # 3. Determine Risk Level
        if prob <= 0.20:
            risk = "Low"
        elif prob <= 0.40:
            risk = "Moderate"
        elif prob <= 0.70:
            risk = "High"
        else:
            risk = "Extreme"

        # 4. Calculate Confidence Score (derived from probability distance to decision threshold)
        confidence = min(0.99, round(0.5 + abs(prob - 0.5) * 1.07, 2))

        # 5. Explainability / Local feature analysis
        explanation = []
        
        temp = input_data["temperature"]
        hum = input_data["humidity"]
        wind = input_data["wind_speed"]
        rain = input_data["rainfall"]
        ndvi = input_data["ndvi"]
        prev_30d = input_data["previous_events_30d"]

        # Rules-based explanation matching the model's feature thresholds
        if temp >= 35:
            explanation.append("Temperature is significantly above seasonal average.")
        elif temp >= 30:
            explanation.append("High temperature increases fuel ease of ignition.")
            
        if hum <= 18:
            explanation.append("Humidity is critically low.")
        elif hum <= 30:
            explanation.append("Low relative humidity reduces fuel moisture.")
            
        if wind >= 20:
            explanation.append("Wind speed favors rapid fire spread.")
        elif wind >= 12:
            explanation.append("Moderate winds support fire oxygenation and propagation.")
            
        if ndvi >= 0.60:
            explanation.append("Vegetation density is high.")
        elif ndvi >= 0.40:
            explanation.append("Moderate vegetation provides continuous fuel load.")
            
        if rain == 0.0:
            explanation.append("No recent rainfall has increased fuel dryness.")
        elif rain < 1.0:
            explanation.append("Minimal recent precipitation did not offset fuel dryness.")

        if prev_30d >= 8:
            explanation.append("Recent localized fires indicate high regional susceptibility.")

        # Fallback if no specific thresholds are hit
        if not explanation:
            explanation.append("Environmental indicators reflect baseline hazard risk.")

        # 6. Fetch Model Feature Importances for the core wildfire variables
        model_importances = self._model.feature_importances_
        feature_imp_map = {name: float(imp) for name, imp in zip(feature_cols, model_importances)}
        
        # Map core wildfire features and normalize them to match target format
        core_features = ["temperature", "humidity", "wind_speed", "ndvi", "rainfall", "elevation"]
        raw_core_imps = {name: feature_imp_map.get(name, 0.05) for name in core_features}
        total_core_imp = sum(raw_core_imps.values())
        
        feature_importance = {
            name: round(imp / total_core_imp, 2) for name, imp in raw_core_imps.items()
        }

        return {
            "hazard": self.hazard_name,
            "risk": risk,
            "probability": round(prob, 2),
            "confidence": confidence,
            "explanation": explanation,
            "feature_importance": feature_importance
        }

    def predict_batch(self, batch_data: list) -> list:
        if self._model is None:
            if os.path.exists(self.model_path):
                self.load_model()
            else:
                raise RuntimeError("Wildfire model not trained or file missing.")

        if not batch_data:
            return []

        # Prepare inputs as a single DataFrame for extreme speed
        season_map = {'spring': 0, 'summer': 1, 'autumn': 2, 'winter': 3}
        rows = []
        for item in batch_data:
            season = item.get("season", "summer").lower()
            season_encoded = season_map.get(season, -1)
            rows.append({
                "latitude": item["latitude"],
                "longitude": item["longitude"],
                "temperature": item["temperature"],
                "humidity": item["humidity"],
                "pressure": item["pressure"],
                "wind_speed": item["wind_speed"],
                "rainfall": item["rainfall"],
                "cloud_cover": item["cloud_cover"],
                "elevation": item["elevation"],
                "ndvi": item["ndvi"],
                "previous_events_7d": item["previous_events_7d"],
                "previous_events_30d": item["previous_events_30d"],
                "previous_events_90d": item["previous_events_90d"],
                "month": item["month"],
                "season_encoded": season_encoded
            })

        feature_cols = [
            "latitude", "longitude", "temperature", "humidity", "pressure", 
            "wind_speed", "rainfall", "cloud_cover", "elevation", "ndvi", 
            "previous_events_7d", "previous_events_30d", "previous_events_90d",
            "month", "season_encoded"
        ]
        
        df_in = pd.DataFrame(rows)[feature_cols]

        # Single batch prediction run
        probs = self._model.predict_proba(df_in)[:, 1]

        # Calculate importances once
        model_importances = self._model.feature_importances_
        feature_imp_map = {name: float(imp) for name, imp in zip(feature_cols, model_importances)}
        core_features = ["temperature", "humidity", "wind_speed", "ndvi", "rainfall", "elevation"]
        raw_core_imps = {name: feature_imp_map.get(name, 0.05) for name in core_features}
        total_core_imp = sum(raw_core_imps.values())
        feature_importance = {
            name: round(imp / total_core_imp, 2) for name, imp in raw_core_imps.items()
        }

        # Build results
        results = []
        for i, item in enumerate(batch_data):
            prob = float(probs[i])
            
            if prob <= 0.20:
                risk = "Low"
            elif prob <= 0.40:
                risk = "Moderate"
            elif prob <= 0.70:
                risk = "High"
            else:
                risk = "Extreme"

            confidence = min(0.99, round(0.5 + abs(prob - 0.5) * 1.07, 2))

            explanation = []
            temp = item["temperature"]
            hum = item["humidity"]
            wind = item["wind_speed"]
            rain = item["rainfall"]
            ndvi = item["ndvi"]
            prev_30d = item["previous_events_30d"]

            if temp >= 35:
                explanation.append("Temperature is significantly above seasonal average.")
            elif temp >= 30:
                explanation.append("High temperature increases fuel ease of ignition.")
                
            if hum <= 18:
                explanation.append("Humidity is critically low.")
            elif hum <= 30:
                explanation.append("Low relative humidity reduces fuel moisture.")
                
            if wind >= 20:
                explanation.append("Wind speed favors rapid fire spread.")
            elif wind >= 12:
                explanation.append("Moderate winds support fire oxygenation.")
                
            if ndvi >= 0.60:
                explanation.append("Vegetation density is high.")
            elif ndvi >= 0.40:
                explanation.append("Moderate vegetation provides continuous fuel load.")
                
            if rain == 0.0:
                explanation.append("No recent rainfall has increased fuel dryness.")
            elif rain < 1.0:
                explanation.append("Minimal recent precipitation did not offset fuel dryness.")

            if prev_30d >= 8:
                explanation.append("Recent localized fires indicate high regional susceptibility.")

            if not explanation:
                explanation.append("Environmental indicators reflect baseline hazard risk.")

            results.append({
                "hazard": self.hazard_name,
                "risk": risk,
                "probability": round(prob, 2),
                "confidence": confidence,
                "explanation": explanation,
                "feature_importance": feature_importance
            })

        return results
