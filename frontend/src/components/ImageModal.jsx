import React, { useEffect } from 'react';
import { X } from 'lucide-react';

function ImageModal({ event, onClose }) {
  useEffect(() => {
    // Inject vertical scan keyframes if they don't exist
    if (typeof document !== 'undefined' && !document.getElementById('scan-vertical-keyframes')) {
      const styleTag = document.createElement('style');
      styleTag.id = 'scan-vertical-keyframes';
      styleTag.innerHTML = `
        @keyframes scan-vertical {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
      `;
      document.head.appendChild(styleTag);
    }
  }, []);

  if (!event) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>SATELLITE DATA DOWNLINK</h3>
          <button onClick={onClose} style={styles.closeBtn} title="Close Downlink">
            <X size={18} className="glow-cyan" />
          </button>
        </div>
        <div style={styles.modalBody}>
          <div style={styles.imgWrapper}>
            <img 
              src={`https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/${event.location[1]},${event.location[0]},11,0,0/500x240?access_token=${import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}`} 
              alt={event.title} 
              style={styles.image}
            />
            <div style={styles.scanLine}></div>
          </div>
          <div style={styles.details}>
            <h4 style={styles.eventTitle}>{event.title}</h4>
            <div style={styles.metadataGrid}>
              <div style={styles.metaItem}>
                <span style={styles.label}>ID:</span>
                <span className="mono-telemetry glow-cyan" style={styles.value}>{event.id}</span>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.label}>CATEGORY:</span>
                <span className="mono-telemetry" style={{ ...styles.value, color: getCategoryColor(event.category) }}>
                  {event.category?.toUpperCase()}
                </span>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.label}>COORDINATES:</span>
                <span className="mono-telemetry" style={styles.value}>
                  {event.location[0].toFixed(4)}° N, {event.location[1].toFixed(4)}° E
                </span>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.label}>TIMESTAMP:</span>
                <span className="mono-telemetry" style={styles.value}>{event.date}</span>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.label}>RESOLUTION:</span>
                <span className="mono-telemetry" style={styles.value}>1.5M / PIXEL</span>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.label}>INSTRUMENT:</span>
                <span className="mono-telemetry" style={styles.value}>LANDSAT_9 OLI-2</span>
              </div>
            </div>
            <p style={styles.description}>{event.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const getCategoryColor = (category) => {
  switch (category?.toLowerCase()) {
    case 'wildfire': return 'var(--color-red)';
    case 'storm': return 'var(--color-cyan)';
    case 'volcano': return 'var(--color-amber)';
    case 'flood': return 'var(--color-blue)';
    default: return 'var(--color-green)';
  }
};

const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 8, 16, 0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(8px)',
  },
  modalContent: {
    width: '90%',
    maxWidth: '540px',
    backgroundColor: 'var(--bg-nebula-card)',
    border: '1px solid rgba(0, 242, 254, 0.35)',
    boxShadow: '0 0 24px rgba(0, 242, 254, 0.15)',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(9, 13, 22, 0.6)',
  },
  modalTitle: {
    fontSize: '0.9rem',
    color: 'var(--color-text-primary)',
    letterSpacing: '0.05em',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    padding: '20px',
  },
  imgWrapper: {
    position: 'relative',
    width: '100%',
    height: '240px',
    borderRadius: '6px',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    marginBottom: '16px',
    backgroundColor: '#090d16',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '4px',
    background: 'linear-gradient(to bottom, rgba(0, 242, 254, 0) 0%, rgba(0, 242, 254, 0.6) 50%, rgba(0, 242, 254, 0) 100%)',
    animation: 'scan-vertical 3s linear infinite',
  },
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  eventTitle: {
    fontSize: '1rem',
    color: '#ffffff',
    fontWeight: '600',
  },
  metadataGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px 16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '12px',
  },
  metaItem: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
  },
  label: {
    color: 'var(--color-text-secondary)',
  },
  value: {
    color: 'var(--color-text-primary)',
    fontWeight: '500',
  },
  description: {
    fontSize: '0.8rem',
    color: 'var(--color-text-secondary)',
    lineHeight: '1.5',
  },
};

export default ImageModal;
