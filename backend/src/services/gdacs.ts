export type DisasterType =
  | "earthquake"
  | "cyclone"
  | "flood"
  | "volcano"
  | "drought"
  | "wildfire";

export type AlertLevel = "green" | "orange" | "red";

export interface DisasterEvent {
  id: string;
  type: DisasterType;
  name: string;
  alertLevel: AlertLevel;
  country: string;
  fromDate: string;
  toDate: string;
  lat: number;
  lng: number;
  raw: Record<string, unknown>;
}

interface CacheEntry {
  data: DisasterEvent[];
  expiresAt: number;
}

// In-memory cache mapping serialized query parameters to cache entries
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const typeMap: Record<string, DisasterType> = {
  EQ: "earthquake",
  TC: "cyclone",
  FL: "flood",
  VO: "volcano",
  DR: "drought",
  WF: "wildfire",
};

/**
 * Normalizes a GDACS GeoJSON feature into the DisasterEvent interface.
 */
function normalizeFeature(feature: any): DisasterEvent | null {
  const props = feature.properties || {};
  const gdacsType = props.eventtype;
  const mappedType = typeMap[gdacsType];

  if (!mappedType) {
    // If the event type is not supported by our interface, return null
    return null;
  }

  const rawAlertLevel = (props.alertlevel || "").toLowerCase();
  let alertLevel: AlertLevel = "green";
  if (rawAlertLevel === "orange" || rawAlertLevel === "red" || rawAlertLevel === "green") {
    alertLevel = rawAlertLevel as AlertLevel;
  }

  const coordinates = feature.geometry?.coordinates || [];
  const lng = typeof coordinates[0] === "number" ? coordinates[0] : 0;
  const lat = typeof coordinates[1] === "number" ? coordinates[1] : 0;

  return {
    id: props.eventid?.toString() || props.episodeid?.toString() || Math.random().toString(),
    type: mappedType,
    name: props.name || props.eventname || "Unknown Event",
    alertLevel,
    country: props.country || "",
    fromDate: props.fromdate || "",
    toDate: props.todate || "",
    lat,
    lng,
    raw: props,
  };
}

interface FetchGDACSParams {
  eventlist?: string;
  alertlevel?: string;
  fromdate?: string;
  todate?: string;
}

/**
 * Fetches disaster events from the GDACS API, paginating if needed, caching results, and normalizing them.
 */
export async function getDisasters(params: FetchGDACSParams): Promise<DisasterEvent[]> {
  const eventlist = params.eventlist || "EQ;TC;FL;VO;DR;WF";
  const alertlevel = params.alertlevel || "green;orange;red";
  const fromdate = params.fromdate || "";
  const todate = params.todate || "";

  const cacheKey = JSON.stringify({ eventlist, alertlevel, fromdate, todate });
  const cached = cache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    console.log("[GDACS Service] Serving from cache");
    return cached.data;
  }

  console.log("[GDACS Service] Fetching from GDACS API");
  const allEvents: DisasterEvent[] = [];
  let page = 1;
  const maxPages = 5;

  while (page <= maxPages) {
    const query = new URLSearchParams();
    query.set("eventlist", eventlist);
    query.set("alertlevel", alertlevel);
    if (fromdate) query.set("fromdate", fromdate);
    if (todate) query.set("todate", todate);
    query.set("pagenumber", page.toString());
    query.set("pagesize", "100");

    const url = `https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?${query.toString()}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`GDACS API responded with status ${response.status}`);
      }

      const data = await response.json();
      const features = data?.features || [];

      for (const feature of features) {
        const normalized = normalizeFeature(feature);
        if (normalized) {
          allEvents.push(normalized);
        }
      }

      // Pagination check: GDACS caps at 100 records per call.
      // If we got exactly 100 features (or if there's any pagination info in the response that we can check),
      // we proceed to the next page. Otherwise, the collection is exhausted.
      const hasMorePages = features.length === 100 || (data.metadata && data.metadata.total > allEvents.length);
      if (!hasMorePages) {
        break;
      }

      page++;
    } catch (error) {
      console.error(`[GDACS Service] Error fetching page ${page}:`, error);
      // Stop paginating on error but keep what we have
      break;
    }
  }

  // Cache the final normalized result
  cache.set(cacheKey, {
    data: allEvents,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return allEvents;
}
