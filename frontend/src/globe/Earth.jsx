import React from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import GlobeMarkers from './GlobeMarkers';
import 'leaflet/dist/leaflet.css';

function Earth({ events, hotspots, center = [20, 0], zoom = 2 }) {
  return (
    <div style={styles.wrapper}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        style={styles.map}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={`https://api.mapbox.com/styles/v1/mapbox/satellite-v9/tiles/512/{z}/{x}/{y}@2x?access_token=${import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}`}
          tileSize={512}
          zoomOffset={-1}
        />
        <GlobeMarkers events={events} hotspots={hotspots} />
      </MapContainer>
    </div>
  );
}

const styles = {
  wrapper: {
    height: '100%',
    width: '100%',
    borderRadius: '8px',
    border: '1px solid rgba(59, 130, 246, 0.25)',
    overflow: 'hidden',
    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
  },
  map: {
    height: '100%',
    width: '100%',
  },
};

export default Earth;
