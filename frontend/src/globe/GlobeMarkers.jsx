import React from 'react';
import { Marker, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import EventPopup from './EventPopup';

// Custom pulsing circular markers tailored to disaster categories
const createRadarMarker = (category) => {
  let color = 'var(--color-green)';
  let glow = 'rgba(16, 185, 129, 0.6)';
  
  switch (category?.toLowerCase()) {
    case 'wildfire':
      color = 'var(--color-red)';
      glow = 'rgba(239, 68, 68, 0.7)';
      break;
    case 'storm':
      color = 'var(--color-cyan)';
      glow = 'rgba(0, 242, 254, 0.7)';
      break;
    case 'volcano':
      color = 'var(--color-amber)';
      glow = 'rgba(245, 158, 11, 0.7)';
      break;
    case 'flood':
      color = 'var(--color-blue)';
      glow = 'rgba(59, 130, 246, 0.7)';
      break;
  }

  return L.divIcon({
    html: `
      <div style="position: relative; width: 18px; height: 18px;">
        <div style="
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: ${color};
          opacity: 0.8;
          border: 1.5px solid #ffffff;
          box-shadow: 0 0 8px ${glow};
          z-index: 2;
        "></div>
        <div style="
          position: absolute;
          width: 300%;
          height: 300%;
          top: -100%;
          left: -100%;
          border-radius: 50%;
          background-color: ${color};
          opacity: 0.25;
          animation: map-ping 2s infinite ease-out;
          z-index: 1;
        "></div>
      </div>
    `,
    className: 'radar-map-marker',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10]
  });
};

if (typeof document !== 'undefined' && !document.getElementById('map-ping-keyframes')) {
  const styleTag = document.createElement('style');
  styleTag.id = 'map-ping-keyframes';
  styleTag.innerHTML = `
    @keyframes map-ping {
      0% { transform: scale(0.3); opacity: 0.6; }
      100% { transform: scale(1); opacity: 0; }
    }
  `;
  document.head.appendChild(styleTag);
}

const createFirePixelMarker = () => {
  return L.divIcon({
    html: `
      <div style="
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background-color: var(--color-red);
        box-shadow: 0 0 6px var(--color-red);
        border: 1px solid #ffffff;
      "></div>
    `,
    className: 'fire-pixel-marker',
    iconSize: [6, 6],
    iconAnchor: [3, 3],
  });
};

function GlobeMarkers({ events, hotspots }) {
  if (!events) return null;

  return (
    <>
      {events.map((event) => {
        if (!event.location || event.location.length !== 2) return null;
        return (
          <Marker 
            key={event.id} 
            position={event.location}
            icon={createRadarMarker(event.category)}
          >
            <EventPopup event={event} />
          </Marker>
        );
      })}

      {hotspots && hotspots.map((spot) => {
        if (!spot.location || spot.location.length !== 2) return null;
        return (
          <Marker 
            key={spot.id} 
            position={spot.location}
            icon={createFirePixelMarker()}
          >
            <Tooltip direction="top" offset={[0, -5]} opacity={0.9} permanent={false}>
              <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.7rem', color: '#fff', background: '#090d16', padding: '4px 8px', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.4)' }}>
                THERMAL ANOMALY // SATELLITE: {spot.satellite}
                <br />
                BRIGHTNESS: {spot.brightness} K
              </div>
            </Tooltip>
          </Marker>
        );
      })}
    </>
  );
}

export default GlobeMarkers;
