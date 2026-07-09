import React from 'react';
import { Popup } from 'react-leaflet';

function EventPopup({ event }) {
  const getCategoryTextColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'wildfire': return { color: 'var(--color-red)' };
      case 'storm': return { color: 'var(--color-cyan)' };
      case 'volcano': return { color: 'var(--color-amber)' };
      case 'flood': return { color: 'var(--color-blue)' };
      default: return { color: 'var(--color-green)' };
    }
  };

  if (!event) return null;

  return (
    <Popup>
      <div style={styles.popup}>
        {event.location && (
          <div style={styles.imgWrapper}>
            <img 
              src={`https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/${event.location[1]},${event.location[0]},9,0,0/212x110?access_token=${import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}`} 
              alt="Satellite Telemetry" 
              style={styles.popupImg}
            />
          </div>
        )}
        <div style={styles.popupHeader}>
          <span 
            className="mono-telemetry" 
            style={{ 
              fontSize: '0.7rem', 
              fontWeight: 'bold', 
              ...getCategoryTextColor(event.category) 
            }}
          >
            {event.category?.toUpperCase()}
          </span>
          <span className="mono-telemetry" style={styles.popupId}>
            {event.id}
          </span>
        </div>
        
        <h4 style={styles.popupTitle}>{event.title}</h4>
        <p style={styles.popupDesc}>{event.description}</p>
        
        <div style={styles.popupFooter}>
          <span className="mono-telemetry" style={styles.popupMeta}>
            LAT: {event.location[0].toFixed(3)}
          </span>
          <span className="mono-telemetry" style={styles.popupMeta}>
            LNG: {event.location[1].toFixed(3)}
          </span>
        </div>
      </div>
    </Popup>
  );
}

const styles = {
  popup: {
    padding: '4px',
    maxWidth: '220px',
  },
  imgWrapper: {
    width: '100%',
    height: '110px',
    borderRadius: '4px',
    overflow: 'hidden',
    marginBottom: '8px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
  },
  popupImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  popupHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    paddingBottom: '4px',
    marginBottom: '8px',
  },
  popupId: {
    fontSize: '0.65rem',
    color: 'var(--color-text-secondary)',
  },
  popupTitle: {
    fontSize: '0.85rem',
    color: '#ffffff',
    fontWeight: '600',
    marginBottom: '4px',
  },
  popupDesc: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    lineHeight: '1.4',
    marginBottom: '8px',
  },
  popupFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.65rem',
    color: 'var(--color-text-secondary)',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '4px',
  },
  popupMeta: {
    letterSpacing: '0.05em',
  }
};

export default EventPopup;
