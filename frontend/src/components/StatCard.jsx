import React from 'react';

function StatCard({ title, value, icon: Icon, colorClass = 'glow-cyan', borderClass = 'border-cyan', description, loading }) {
  return (
    <div className={`nasa-card ${borderClass}`} style={styles.card}>
      <div style={styles.header}>
        <span className="mono-telemetry" style={styles.title}>{title}</span>
        {Icon && <Icon className={colorClass} size={20} />}
      </div>
      
      <div style={styles.content}>
        {loading ? (
          <span className="mono-telemetry glow-cyan animate-pulse" style={styles.loadingText}>
            SYNCING...
          </span>
        ) : (
          <h2 className={`mono-telemetry ${colorClass}`} style={styles.value}>
            {value}
          </h2>
        )}
      </div>

      {description && (
        <div style={styles.footer}>
          <span className="mono-telemetry" style={styles.description}>
            // {description}
          </span>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '130px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  title: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    margin: '8px 0',
  },
  value: {
    fontSize: '2.2rem',
    fontWeight: 'bold',
    lineHeight: '1',
  },
  loadingText: {
    fontSize: '1rem',
    letterSpacing: '0.1em',
  },
  footer: {
    marginTop: '8px',
    borderTop: '1px solid rgba(255, 255, 255, 0.04)',
    paddingTop: '6px',
  },
  description: {
    fontSize: '0.65rem',
    color: 'var(--color-text-secondary)',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
};

if (typeof document !== 'undefined' && !document.getElementById('pulse-keyframes')) {
  const styleTag = document.createElement('style');
  styleTag.id = 'pulse-keyframes';
  styleTag.innerHTML = `
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
  .animate-pulse {
    animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
  `;
  document.head.appendChild(styleTag);
}

export default StatCard;
