import React, { useState, useEffect } from 'react';
import { Wind } from 'lucide-react';

function Navbar() {
  const [utcTime, setUtcTime] = useState(new Date().toUTCString());

  useEffect(() => {
    const timer = setInterval(() => {
      setUtcTime(new Date().toUTCString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header style={styles.header}>
      <div style={styles.telemetryGroup}>
        <Wind className="glow-aurora" size={18} style={{ marginRight: '8px' }} />
        <span className="mono-telemetry" style={styles.platformTitle}>
          EARTHSCOPE_AI // DATA_FEED:
        </span>
        <span className="mono-telemetry glow-aurora" style={styles.statusText}>
          SECURE // SATELLITE_COMMS_ACTIVE
        </span>
      </div>

      <div style={styles.clockGroup}>
        <div style={styles.statusIndicator}>
          <span style={styles.pulseDot}></span>
          <span className="mono-telemetry" style={styles.statusLabel}>ORBITAL_TIME</span>
        </div>
        <span className="mono-telemetry glow-amber" style={styles.clock}>
          {utcTime}
        </span>
      </div>
    </header>
  );
}

const styles = {
  header: {
    height: '64px',
    backgroundColor: 'rgba(11, 17, 32, 0.85)',
    backdropFilter: 'blur(8px)',
    borderBottom: '1px solid rgba(45, 212, 191, 0.18)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    position: 'fixed',
    top: 0,
    right: 0,
    left: '260px',
    zIndex: 10,
  },
  telemetryGroup: {
    display: 'flex',
    alignItems: 'center',
  },
  platformTitle: {
    color: 'var(--color-text-secondary)',
    marginRight: '8px',
    fontSize: '0.85rem',
  },
  statusText: {
    fontSize: '0.85rem',
  },
  clockGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: '4px 8px',
    borderRadius: '4px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
  },
  pulseDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-green)',
    boxShadow: '0 0 8px var(--color-green)',
    animation: 'pulse 1.5s infinite ease-in-out',
  },
  statusLabel: {
    fontSize: '0.65rem',
    color: 'var(--color-text-secondary)',
    letterSpacing: '0.05em',
  },
  clock: {
    fontSize: '0.9rem',
    letterSpacing: '0.05em',
  },
};

export default Navbar;
