# 🌍 EarthScope AI

> **An AI-powered Earth Intelligence Platform for global environmental hazard monitoring, historical intelligence, and explainable risk assessment.**

EarthScope AI is a full-stack geospatial intelligence platform that combines **real-time disaster data**, **weather observations**, **satellite visualization**, **historical analytics**, and **explainable machine learning** into a single interactive Earth interface.

Instead of attempting to predict the exact occurrence of future disasters, EarthScope AI estimates **environmental hazard risk** using historical observations and environmental conditions, providing transparent explanations for every assessment.

---

## ✨ Key Features

### 🌍 Interactive Earth Viewer

- CesiumJS powered 3D globe
- Leaflet 2D map
- Camera-aware rendering
- Smooth navigation
- Viewport-aware event loading

---

### 🚨 Live Disaster Monitoring

Monitor global disasters in real time.

Supported hazards:

- 🔥 Wildfires
- 🌊 Floods
- 🌍 Earthquakes
- 🌪 Tropical Cyclones
- 🌋 Volcanoes
- 🌾 Droughts

---

### 🛰️ Satellite & Weather Layers

Satellite Layers

- Blue Marble
- True Color
- Night Lights
- Terrain
- Hybrid
- Street Maps

Weather Layers

- Temperature
- Rainfall
- Wind Speed
- Humidity
- Pressure
- Cloud Cover

---

### 📚 Historical Intelligence

- Historical disaster archive
- Search & filtering
- Event timeline
- Weather enrichment
- Elevation enrichment
- Environmental feature generation

---

### 🤖 AI Risk Engine

Current implementation

✅ Wildfire Risk Assessment

The AI Risk Engine evaluates environmental conditions to estimate wildfire risk.

Model outputs include:

- Risk Level
- Probability
- Confidence Score
- Feature Importance
- Explainable AI reasoning

The architecture is designed to support future hazard models including:

- Flood Risk
- Drought Risk
- Cyclone Impact
- Heatwave Risk
- Landslide Risk

---

### 🔥 Dynamic Risk Visualization

EarthScope AI renders AI-generated environmental risk directly on the globe.

Features include:

- Dynamic risk heatmaps
- Camera-aware prediction grids
- Click-to-inspect risk analysis
- Confidence visualization
- Live risk updates

---

# 🏗 Architecture

```text
                    EarthScope AI

      External Data Sources
      ───────────────────────────
      • GDACS
      • NASA FIRMS
      • Open-Meteo
      • Elevation API
                 │
                 ▼
     Historical Collection Pipeline
                 │
                 ▼
          SQLite + Drizzle ORM
                 │
                 ▼
     Earth Intelligence Dataset
                 │
                 ▼
        AI Risk Engine (FastAPI)
                 │
                 ▼
          Hono REST Backend
                 │
                 ▼
      React + Cesium + Leaflet
```

---

# 🛠 Technology Stack

## Frontend

- React
- TypeScript
- Vite
- CesiumJS
- Leaflet
- TailwindCSS
- React Query

## Backend

- Hono
- SQLite
- Drizzle ORM

## Machine Learning

- Python
- FastAPI
- scikit-learn
- Pandas
- NumPy

---

# 🌐 Data Sources

| Source | Purpose |
|---------|----------|
| GDACS | Global disaster events |
| NASA FIRMS | Active wildfire detection |
| Open-Meteo | Historical & live weather |
| Elevation APIs | Terrain analysis |

---

# 📂 Project Structure

```text
EarthScope-AI/

├── frontend/
│   ├── components/
│   ├── globe/
│   ├── layers/
│   ├── pages/
│   ├── services/
│   └── hooks/
│
├── backend/
│   ├── routes/
│   ├── collectors/
│   ├── database/
│   ├── services/
│   └── middleware/
│
├── ml/
│   ├── api/
│   ├── models/
│   ├── datasets/
│   ├── training/
│   ├── inference/
│   └── explainability/
│
└── docs/
```

---

# 🚀 Getting Started

## Clone the repository

```bash
git clone https://github.com/Blank-sketch325/EarthScope-AI.git

cd EarthScope-AI
```

---

## Install Dependencies

### Frontend

```bash
cd frontend
npm install
```

### Backend

```bash
cd backend
npm install
```

### Machine Learning

```bash
cd ml
pip install -r requirements.txt
```

---

## Run the Project

### Backend

```bash
npm run dev
```

### Machine Learning API

```bash
python main.py
```

### Frontend

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

# 🔌 API Endpoints

## Backend

```
GET /api/disasters
GET /api/history
GET /api/weather
```

## AI

```
POST /api/risk/wildfire
```

Example response

```json
{
  "hazard": "Wildfire",
  "risk": "High",
  "probability": 0.84,
  "confidence": 0.91,
  "explanation": [
    "High temperature",
    "Low humidity",
    "Strong winds"
  ]
}
```

---

# 🧠 AI Risk Engine

The current implementation uses a **Random Forest Classifier** trained on historical environmental observations.

Input Features

- Temperature
- Humidity
- Wind Speed
- Rainfall
- Elevation
- Historical Disaster Density
- NDVI
- Seasonal Features

Output

- Risk Classification
- Probability Score
- Confidence Score
- Feature Importance
- Human-readable explanation

The architecture is modular and designed to support multiple hazard models in future releases.

---

# 📊 Current Capabilities

- ✅ Interactive 3D Earth Viewer
- ✅ Historical Disaster Database
- ✅ Live Disaster Monitoring
- ✅ Weather Visualization
- ✅ Satellite Layers
- ✅ Explainable AI Risk Engine
- ✅ Dynamic Risk Heatmaps
- ✅ Viewport-aware Rendering
- ✅ Environmental Dataset Pipeline

---

# 🚧 Roadmap

## Version 1.0

- [x] Earth Viewer
- [x] Historical Intelligence
- [x] AI Risk Engine
- [x] Dynamic Risk Visualization


---

# ⚠ Disclaimer

EarthScope AI is intended for **educational and research purposes**.

The AI Risk Engine estimates environmental hazard risk using historical observations and environmental conditions.

It **does not predict the exact occurrence, location, or timing of future disasters** and should not be used as an official emergency warning system.

---


# 📄 License

This project is licensed under the **MIT License**.

---

# ⭐ Support

If you found this project interesting or useful, consider giving it a ⭐ on GitHub.

Your support helps make the project more visible to other developers and researchers.
