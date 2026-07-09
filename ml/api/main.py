import sys
import os
from contextlib import asynccontextmanager

# Guarantee that the ml/ parent directory is in the Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from inference.engine import engine
from inference.wildfire_model import WildfireRiskModel

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Register models on startup
    wildfire_model = WildfireRiskModel()
    engine.register_model("wildfire", wildfire_model)
    yield

app = FastAPI(
    title="EarthScope AI - Earth Intelligence Risk Engine",
    description="Estimates environmental hazard risk using machine learning, historical data, and current conditions.",
    version="1.0.0",
    lifespan=lifespan
)

class WildfireInput(BaseModel):
    latitude: float = Field(..., description="Latitude coordinate", example=34.15)
    longitude: float = Field(..., description="Longitude coordinate", example=-118.42)
    temperature: float = Field(..., description="Temperature in Celsius", example=37)
    humidity: float = Field(..., description="Relative Humidity in percentage", example=15)
    pressure: float = Field(..., description="Atmospheric pressure in hPa", example=1007)
    wind_speed: float = Field(..., description="Wind speed in km/h", example=24)
    rainfall: float = Field(..., description="Precipitation in mm", example=0)
    cloud_cover: float = Field(..., description="Cloud cover percentage", example=8)
    elevation: float = Field(..., description="Terrain elevation in meters", example=315)
    ndvi: float = Field(..., description="Vegetation index (NDVI)", example=0.71)
    month: int = Field(..., description="Month number (1-12)", example=7)
    season: str = Field(..., description="Season name (spring, summer, autumn, winter)", example="summer")
    previous_events_7d: int = Field(..., description="Previous fires in the last 7 days", example=2)
    previous_events_30d: int = Field(..., description="Previous fires in the last 30 days", example=8)
    previous_events_90d: int = Field(..., description="Previous fires in the last 90 days", example=16)

@app.post("/api/risk/wildfire")
async def predict_wildfire_risk(payload: WildfireInput):
    try:
        # Convert pydantic payload to dictionary (backwards compatible with v1/v2)
        input_dict = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        result = engine.predict("wildfire", input_dict)
        return result
    except ValueError as val_err:
        raise HTTPException(status_code=400, detail=str(val_err))
    except Exception as e:
        print(f"[API Error] Error predicting wildfire risk: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class WildfireBatchInput(BaseModel):
    batch: list[WildfireInput]

@app.post("/api/risk/wildfire/batch")
async def predict_wildfire_risk_batch(payload: WildfireBatchInput):
    try:
        input_dicts = [item.model_dump() if hasattr(item, "model_dump") else item.dict() for item in payload.batch]
        results = engine.predict_batch("wildfire", input_dicts)
        return results
    except ValueError as val_err:
        raise HTTPException(status_code=400, detail=str(val_err))
    except Exception as e:
        print(f"[API Error] Error in batch prediction: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {
        "service": "EarthScope AI Risk Engine",
        "status": "online",
        "registered_models": ["wildfire"]
    }
