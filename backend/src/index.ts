import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getDisasters } from './services/gdacs.js';
import { runDailyCollector } from './collectors/collector.js';
import { db } from './database/db.js';
import * as schema from './database/schema.js';
import { eq } from 'drizzle-orm';

const app = new Hono();

// Enable CORS for all API routes
app.use('/api/*', cors());

// Map frontend disaster event type names to GDACS codes
const reverseTypeMap: Record<string, string> = {
  earthquake: 'EQ',
  cyclone: 'TC',
  flood: 'FL',
  volcano: 'VO',
  drought: 'DR',
  wildfire: 'WF',
};

app.get('/api/disasters', async (c) => {
  const eventtype = c.req.query('eventtype');
  const alertlevel = c.req.query('alertlevel');
  const fromdate = c.req.query('fromdate');
  const todate = c.req.query('todate');
  const country = c.req.query('country');

  // Bounding box filter: bbox=minLat,minLng,maxLat,maxLng
  const bbox = c.req.query('bbox');

  // Pagination
  const page = Math.max(1, parseInt(c.req.query('page') || '1', 10));
  const limit = Math.min(1000, Math.max(1, parseInt(c.req.query('limit') || '500', 10)));

  // Convert eventtype parameter (e.g. "earthquake,flood") to GDACS eventlist (e.g. "EQ;FL")
  let eventlist: string | undefined;
  if (eventtype) {
    eventlist = eventtype
      .split(/[;,]/)
      .map((t) => reverseTypeMap[t.trim().toLowerCase()])
      .filter(Boolean)
      .join(';');
  }

  // Convert alertlevel parameter to GDACS alertlevel format (semicolon-separated)
  let alertlevelMapped: string | undefined;
  if (alertlevel) {
    alertlevelMapped = alertlevel
      .split(/[;,]/)
      .map((l) => l.trim().toLowerCase())
      .filter((l) => l === 'green' || l === 'orange' || l === 'red')
      .join(';');
  }

  try {
    // Fetch full cached event set from GDACS
    let disasters = await getDisasters({
      eventlist,
      alertlevel: alertlevelMapped,
      fromdate,
      todate,
    });

    // Server-side bbox filter (with IDL crossing support)
    if (bbox) {
      const parts = bbox.split(',').map(Number);
      if (parts.length === 4 && parts.every((n) => !isNaN(n))) {
        const [minLat, minLng, maxLat, maxLng] = parts;
        if (minLng <= maxLng) {
          disasters = disasters.filter(
            (d) => d.lat >= minLat && d.lat <= maxLat && d.lng >= minLng && d.lng <= maxLng
          );
        } else {
          disasters = disasters.filter(
            (d) => d.lat >= minLat && d.lat <= maxLat && (d.lng >= minLng || d.lng <= maxLng)
          );
        }
      }
    }

    // Server-side country filter (case-insensitive substring match)
    if (country) {
      const countryLower = country.toLowerCase();
      disasters = disasters.filter((d) =>
        (d.country || '').toLowerCase().includes(countryLower)
      );
    }

    // Server-side eventtype post-filter (filter normalized types, not GDACS codes)
    // This handles the case where GDACS was queried with all types but the client
    // wants a specific subset of the cached results
    if (eventtype) {
      const requestedTypes = eventtype
        .split(/[;,]/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      if (requestedTypes.length > 0) {
        disasters = disasters.filter((d) => requestedTypes.includes(d.type));
      }
    }

    // Server-side alertlevel post-filter
    if (alertlevel) {
      const requestedLevels = alertlevel
        .split(/[;,]/)
        .map((l) => l.trim().toLowerCase())
        .filter(Boolean);
      if (requestedLevels.length > 0) {
        disasters = disasters.filter((d) => requestedLevels.includes(d.alertLevel));
      }
    }

    const total = disasters.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const paginatedDisasters = disasters.slice(offset, offset + limit);

    return c.json({
      data: paginatedDisasters,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error: any) {
    console.error('[Hono Server] Error in /api/disasters endpoint:', error);
    return c.json({ error: error.message || 'Internal Server Error' }, 500);
  }
});

// Dynamic AI Risk Visualization grid generator
app.get('/api/risk/grid', async (c) => {
  const hazard = c.req.query('hazard') || 'wildfire';
  const minLat = parseFloat(c.req.query('minLat') || '-90');
  const maxLat = parseFloat(c.req.query('maxLat') || '90');
  const minLng = parseFloat(c.req.query('minLng') || '-180');
  const maxLng = parseFloat(c.req.query('maxLng') || '180');
  let res = parseFloat(c.req.query('resolution') || '0.25');

  // Clamp resolution to keep grid size <= 120 cells for extreme UI fluidity
  const height = maxLat - minLat;
  const width = maxLng - minLng;
  const targetCells = 120;
  const rawCellsCount = (height / res) * (width / res);
  if (rawCellsCount > targetCells) {
    res = Math.max(res, Math.sqrt((height * width) / targetCells));
  }

  // Generate cells grid
  const cells: { lat: number; lng: number }[] = [];
  for (let lat = minLat + res / 2; lat < maxLat; lat += res) {
    for (let lng = minLng + res / 2; lng < maxLng; lng += res) {
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        cells.push({ lat, lng });
      }
    }
  }

  if (cells.length === 0) {
    return c.json([]);
  }

  try {
    // 1. Fetch active wildfires from SQLite database to calculate prior density in memory
    const wildfires = await db
      .select()
      .from(schema.events)
      .where(eq(schema.events.eventType, 'wildfire'));

    const countPriors = (lat: number, lng: number, days: number) => {
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      return wildfires.filter((w) => {
        const wDate = new Date(w.date).getTime();
        return (
          wDate >= cutoff &&
          Math.abs(w.latitude - lat) <= 2.5 &&
          Math.abs(w.longitude - lng) <= 2.5
        );
      }).length;
    };

    // 2. Fetch current weather from Open-Meteo Forecast API in coordinate batches of 50
    const weatherData: any[] = [];
    const batchSize = 50;
    
    for (let i = 0; i < cells.length; i += batchSize) {
      const batchCells = cells.slice(i, i + batchSize);
      const lats = batchCells.map((cell) => cell.lat.toFixed(4)).join(',');
      const lngs = batchCells.map((cell) => cell.lng.toFixed(4)).join(',');
      
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,precipitation,cloud_cover`;
      
      const response = await fetch(weatherUrl);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          weatherData.push(...data);
        } else {
          weatherData.push(data);
        }
      } else {
        batchCells.forEach(() => {
          weatherData.push({
            current: {
              temperature_2m: 22.0,
              relative_humidity_2m: 50.0,
              pressure_msl: 1013.0,
              wind_speed_10m: 10.0,
              precipitation: 0.0,
              cloud_cover: 20.0,
            },
          });
        });
      }
    }

    // 3. Build features payload for FastAPI Risk Engine
    const currentMonth = new Date().getMonth() + 1;
    const currentSeason = ['winter', 'spring', 'summer', 'autumn'][Math.floor(((currentMonth % 12) / 3))];

    const batchPayload = cells.map((cell, idx) => {
      const weather = weatherData[idx]?.current || {};
      const lat = cell.lat;
      const lng = cell.lng;
      
      // Simulate NDVI based on latitude
      const absLat = Math.abs(lat);
      let ndvi = 0.45;
      if (absLat < 20) ndvi = 0.75;
      else if (absLat > 60) ndvi = 0.1;
      
      return {
        latitude: lat,
        longitude: lng,
        temperature: weather.temperature_2m ?? 20.0,
        humidity: weather.relative_humidity_2m ?? 50.0,
        pressure: weather.pressure_msl ?? 1013.0,
        wind_speed: weather.wind_speed_10m ?? 12.0,
        rainfall: weather.precipitation ?? 0.0,
        cloud_cover: weather.cloud_cover ?? 10.0,
        elevation: 150.0,
        ndvi,
        month: currentMonth,
        season: currentSeason,
        previous_events_7d: countPriors(lat, lng, 7),
        previous_events_30d: countPriors(lat, lng, 30),
        previous_events_90d: countPriors(lat, lng, 90),
      };
    });

    // 4. Query FastAPI Risk Engine batch endpoint
    const pyApiUrl = 'http://127.0.0.1:8000/api/risk/wildfire/batch';
    const pyResponse = await fetch(pyApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ batch: batchPayload }),
    });

    if (!pyResponse.ok) {
      throw new Error(`FastAPI Risk Engine responded with status ${pyResponse.status}`);
    }

    const predictions = await pyResponse.json();

    // 5. Combine and return prediction cells
    const gridResult = cells.map((cell, idx) => {
      const pred = predictions[idx] || {};
      return {
        latitude: cell.lat,
        longitude: cell.lng,
        resolution: res,
        probability: pred.probability ?? 0.0,
        risk: pred.risk ?? 'Low',
        confidence: pred.confidence ?? 0.5,
        explanation: pred.explanation ?? [],
        feature_importance: pred.feature_importance ?? {},
        lastUpdate: new Date().toISOString(),
      };
    });

    return c.json(gridResult);

  } catch (error: any) {
    console.error('[Hono Server] Error generating risk grid:', error);
    return c.json({ error: error.message || 'Internal Server Error' }, 500);
  }
});

// Trigger daily historical disaster event collection & enrichment
app.post('/api/collect', async (c) => {
  try {
    const stats = await runDailyCollector();
    return c.json({ success: true, ...stats });
  } catch (error: any) {
    console.error('[Hono Server] Error running collector:', error);
    return c.json({ success: false, error: error.message || 'Internal Server Error' }, 500);
  }
});

app.get('/', (c) => {
  return c.text('Disaster Platform Backend API');
});

const port = 5000;
serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
    // Run collector in the background on startup to seed the database
    runDailyCollector().catch((err) => {
      console.error('[Hono Server] Startup collection failed:', err);
    });
  }
);

