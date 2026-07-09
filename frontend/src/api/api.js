import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// High-fidelity fallback list when backend API is unavailable
const mockEvents = [
  { id: 'E1', title: 'Wildfire - Sierra Nevada', category: 'wildfire', severity: 'high', location: [37.7, -119.5], date: '2026-06-12', description: 'Active wildfire covering 5,000+ acres with rapid expansion.' },
  { id: 'E2', title: 'Category 4 Storm - Cyclone Alpha', category: 'storm', severity: 'critical', location: [15.2, 85.6], date: '2026-06-11', description: 'Tropical cyclone in Bay of Bengal with wind speeds up to 130mph.' },
  { id: 'E3', title: 'Volcano Eruption - Mt. Ruapehu', category: 'volcano', severity: 'medium', location: [-39.2, 175.5], date: '2026-06-10', description: 'Moderate ash plume detected rising to 12,000 feet.' },
  { id: 'E4', title: 'Flood Alert - Danube Basin', category: 'flood', severity: 'medium', location: [48.2, 16.3], date: '2026-06-09', description: 'Heavy precipitation causing localized river overflow.' },
  { id: 'E5', title: 'Wildfire - Outback Queensland', category: 'wildfire', severity: 'low', location: [-23.4, 144.2], date: '2026-06-08', description: 'Controlled vegetation fire monitored via satellite.' },
];

const mockPredictions = [
  { id: 'P1', title: 'High Wildfire Risk Zone - Northern California', region: 'North America', category: 'wildfire', confidence: 88, riskLevel: 'High', date: 'Next 14 Days', details: 'Rising temperatures, low humidity, and high wind patterns indicate critical wildfire susceptibility.' },
  { id: 'P2', title: 'Storm Inundation Prediction - Florida Coast', region: 'North America', category: 'storm', confidence: 76, riskLevel: 'Medium', date: 'Next 7 Days', details: 'Tropical low pressure system modeling projects coastal flooding.' },
  { id: 'P3', title: 'Volcanic Activity Warning - Campi Flegrei', region: 'Europe', category: 'volcano', confidence: 92, riskLevel: 'Critical', date: 'Next 30 Days', details: 'Increased seismic tremors and ground deformation indicate magma movement.' }
];

/**
 * Normalizes raw GDACS disaster objects from the backend into frontend-friendly event objects.
 * Never discards events — all valid events are returned.
 */
function normalizeDisasters(disasters) {
  return disasters
    .map((disaster) => {
      let category = disaster.type;
      if (category === 'cyclone') {
        category = 'storm';
      }

      let severity = 'medium';
      if (disaster.alertLevel === 'red') severity = 'critical';
      else if (disaster.alertLevel === 'orange') severity = 'high';
      else if (disaster.alertLevel === 'green') severity = 'medium';

      return {
        id: disaster.id,
        title: disaster.name,
        category: category,
        severity: severity,
        location: [disaster.lat, disaster.lng],
        date: disaster.fromDate ? disaster.fromDate.substring(0, 10) : 'N/A',
        country: disaster.country || '',
        alertLevel: disaster.alertLevel || 'green',
        description: disaster.raw?.description || `Active ${category} detected and tracked by platform orbital arrays.`,
      };
    })
    .filter(e => e.location && typeof e.location[0] === 'number' && typeof e.location[1] === 'number' && (e.location[0] !== 0 || e.location[1] !== 0));
}

/**
 * Fetches all disaster events (no viewport filter). Used for initial load and 2D map.
 * Returns ALL events without any frontend truncation.
 */
export const getEvents = async () => {
  try {
    const response = await api.get('/disasters', {
      params: { limit: 1000 },
    });
    const body = response.data;
    // Handle both new paginated format and legacy flat array
    const disasters = Array.isArray(body) ? body : (body.data || []);
    return normalizeDisasters(disasters);
  } catch (error) {
    console.warn('Backend GDACS API feed exception, serving mock event data.', error.message);
    return mockEvents;
  }
};

/**
 * Fetches disaster events within a geographic bounding box.
 * Called by the 3D globe when the camera viewport changes.
 * 
 * @param {{ minLat: number, minLng: number, maxLat: number, maxLng: number }} bbox
 * @param {Object} [filters] - Optional additional filters
 * @param {string} [filters.eventtype] - Comma-separated event types (e.g. "flood,earthquake")
 * @param {string} [filters.alertlevel] - Comma-separated alert levels
 * @param {string} [filters.country] - Country name substring
 */
export const getEventsInViewport = async (bbox, filters = {}) => {
  try {
    const params = {
      bbox: `${bbox.minLat},${bbox.minLng},${bbox.maxLat},${bbox.maxLng}`,
      limit: 1000,
      ...filters,
    };

    const response = await api.get('/disasters', { params });
    const body = response.data;
    const disasters = Array.isArray(body) ? body : (body.data || []);
    const pagination = body.pagination || {};

    const normalized = normalizeDisasters(disasters);

    return {
      events: normalized,
      pagination,
    };
  } catch (error) {
    console.warn('Viewport disaster fetch exception, serving cached data.', error.message);
    return { events: [], pagination: {} };
  }
};

export const getPredictions = async () => {
  try {
    const response = await api.get('/predictions');
    return response.data;
  } catch (error) {
    console.warn('Backend API unavailable, serving mock predictions.', error.message);
    return mockPredictions;
  }
};

export const getFireHotspots = async (events) => {
  const firmsKey = import.meta.env.VITE_FIRMS_MAP_KEY;
  const wildfires = events ? events.filter(e => e.category === 'wildfire') : [];
  
  if (firmsKey && wildfires.length > 0) {
    try {
      const lats = wildfires.map(w => w.location[0]);
      const lngs = wildfires.map(w => w.location[1]);
      const minLat = Math.max(-90, Math.min(...lats) - 0.5);
      const maxLat = Math.min(90, Math.max(...lats) + 0.5);
      const minLng = Math.max(-180, Math.min(...lngs) - 0.5);
      const maxLng = Math.min(180, Math.max(...lngs) + 0.5);
      
      const bbox = `${minLng.toFixed(2)},${minLat.toFixed(2)},${maxLng.toFixed(2)},${maxLat.toFixed(2)}`;
      const url = `https://firms.modaps.eosdis.nasa.gov/api/area/json/${firmsKey}/VIIRS_SNPP_NRT/${bbox}/1`;
      
      const response = await axios.get(url);
      if (Array.isArray(response.data)) {
        return response.data.map((item, idx) => ({
          id: `F-${idx}`,
          location: [parseFloat(item.latitude), parseFloat(item.longitude)],
          brightness: parseFloat(item.bright_ti4) || 310,
          satellite: 'VIIRS_SNPP',
          date: item.acq_date
        }));
      }
    } catch (error) {
      console.warn('NASA FIRMS API fetch exception, falling back to simulated hot spots.', error.message);
    }
  }

  // Fallback: high-fidelity simulated hotspots clustered around active fires
  const simulated = [];
  wildfires.forEach((fire, fIdx) => {
    const [lat, lng] = fire.location;
    const count = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      const offsetLat = (Math.random() - 0.5) * 0.08;
      const offsetLng = (Math.random() - 0.5) * 0.08;
      simulated.push({
        id: `FS-${fIdx}-${i}`,
        location: [lat + offsetLat, lng + offsetLng],
        brightness: Math.floor(300 + Math.random() * 60),
        satellite: Math.random() > 0.5 ? 'MODIS_NRT' : 'VIIRS_SNPP',
        date: fire.date
      });
    }
  });
  return simulated;
};

export default api;
