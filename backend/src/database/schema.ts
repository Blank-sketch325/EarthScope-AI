import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core';

export const events = sqliteTable('events', {
  id: text('id').primaryKey(),
  date: text('date').notNull(),
  country: text('country').notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  eventType: text('event_type').notNull(),
  severity: text('severity').notNull(),
});

export const enrichments = sqliteTable('enrichments', {
  eventId: text('event_id').primaryKey().references(() => events.id),
  temperature: real('temperature'),
  humidity: real('humidity'),
  pressure: real('pressure'),
  windSpeed: real('wind_speed'),
  rainfall: real('rainfall'),
  cloudCover: real('cloud_cover'),
  terrainElevation: real('terrain_elevation'),
  ndvi: real('ndvi'),
  populationDensity: real('population_density'),
  distanceToWater: real('distance_to_water'),
});
