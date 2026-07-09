import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import ImageModal from './ImageModal';

function EventTable({ events, loading }) {
  const [selectedEvent, setSelectedEvent] = useState(null);

  const getSeverityStyle = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return { color: 'var(--color-red)', fontWeight: 'bold' };
      case 'high': return { color: 'var(--color-amber)', fontWeight: 'bold' };
      case 'medium': return { color: 'var(--color-blue)' };
      default: return { color: 'var(--color-green)' };
    }
  };

  return (
    <div className="nasa-card" style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>LIVE_EVENT_FEED</h3>
        <span className="mono-telemetry glow-green" style={styles.status}>
          // TELEMETRY: OK
        </span>
      </div>

      <div style={styles.tableWrapper}>
        {loading ? (
          <div style={styles.center}>
            <span className="mono-telemetry glow-cyan animate-pulse">DOWNLINK IN PROGRESS...</span>
          </div>
        ) : !events || events.length === 0 ? (
          <div style={styles.center}>
            <span className="mono-telemetry glow-amber">NO ACTIVE ANOMALIES DETECTED</span>
          </div>
        ) : (
          <table className="nasa-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>EVENT TYPE</th>
                <th>DESCRIPTION</th>
                <th>SEVERITY</th>
                <th>COORDINATES</th>
                <th>DATETIME (UTC)</th>
                <th>IMAGING</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td className="mono-telemetry" style={{ fontWeight: 'bold', color: 'var(--color-cyan)' }}>
                    {event.id}
                  </td>
                  <td>
                    <span 
                      className="mono-telemetry"
                      style={{
                        padding: '2px 8px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        ...getCategoryStyle(event.category)
                      }}
                    >
                      {event.category}
                    </span>
                  </td>
                  <td>
                    <div style={styles.eventTitle}>{event.title}</div>
                    <div style={styles.eventDesc}>{event.description}</div>
                  </td>
                  <td>
                    <span className="mono-telemetry" style={getSeverityStyle(event.severity)}>
                      {event.severity?.toUpperCase()}
                    </span>
                  </td>
                  <td 
                    className="mono-telemetry" 
                    style={{ fontSize: '0.8rem', cursor: 'pointer', color: 'var(--color-cyan)', textDecoration: 'underline rgba(0, 242, 254, 0.25)' }}
                    onClick={() => setSelectedEvent(event)}
                    title="View satellite telephoto"
                  >
                    {event.location ? `${event.location[0].toFixed(2)}, ${event.location[1].toFixed(2)}` : 'N/A'}
                  </td>
                  <td className="mono-telemetry" style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                    {event.date}
                  </td>
                  <td>
                    {event.location ? (
                      <button 
                        className="nasa-btn"
                        style={{ padding: '4px 8px', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                        onClick={() => setSelectedEvent(event)}
                        title="Downlink Satellite Imagery"
                      >
                        <Camera size={12} />
                        VIEW
                      </button>
                    ) : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedEvent && (
        <ImageModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}

const getCategoryStyle = (category) => {
  switch (category?.toLowerCase()) {
    case 'wildfire': return { color: 'var(--color-red)', borderColor: 'rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.05)' };
    case 'storm': return { color: 'var(--color-cyan)', borderColor: 'rgba(0, 242, 254, 0.3)', backgroundColor: 'rgba(0, 242, 254, 0.05)' };
    case 'volcano': return { color: 'var(--color-amber)', borderColor: 'rgba(245, 158, 11, 0.3)', backgroundColor: 'rgba(245, 158, 11, 0.05)' };
    case 'flood': return { color: 'var(--color-blue)', borderColor: 'rgba(59, 130, 246, 0.3)', backgroundColor: 'rgba(59, 130, 246, 0.05)' };
    default: return { color: 'var(--color-green)', borderColor: 'rgba(16, 185, 129, 0.3)', backgroundColor: 'rgba(16, 185, 129, 0.05)' };
  }
};

const styles = {
  container: {
    padding: '24px',
    marginTop: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '12px',
  },
  title: {
    fontSize: '0.95rem',
    color: 'var(--color-text-primary)',
  },
  status: {
    fontSize: '0.75rem',
  },
  tableWrapper: {
    overflowX: 'auto',
    width: '100%',
  },
  center: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '40px 0',
  },
  eventTitle: {
    fontWeight: '500',
    color: 'var(--color-text-primary)',
    fontSize: '0.85rem',
  },
  eventDesc: {
    color: 'var(--color-text-secondary)',
    fontSize: '0.75rem',
    marginTop: '3px',
  },
};

export default EventTable;
