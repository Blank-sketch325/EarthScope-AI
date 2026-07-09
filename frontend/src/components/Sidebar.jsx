import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Globe as GlobeIcon, BarChart3, Brain, Radio } from 'lucide-react';

function Sidebar() {
  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Interactive Globe', path: '/map', icon: GlobeIcon },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'ML Predictions', path: '/predictions', icon: Brain },
  ];

  return (
    <aside style={styles.sidebar}>
      <div style={styles.header}>
        <Radio className="glow-cyan" size={24} style={{ marginRight: '10px' }} />
        <div>
          <h1 style={styles.title}>D_PLATFORM</h1>
          <p style={styles.subtitle}>DISASTER PLATFORM</p>
        </div>
      </div>

      <div style={styles.radarContainer}>
        <div style={styles.radarRing}>
          <div style={styles.radarSweep}></div>
          <div style={styles.radarCenter}></div>
        </div>
        <span className="mono-telemetry" style={styles.radarLabel}>L-BAND RECEIVER ACTIVE</span>
      </div>

      <nav style={styles.nav}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                ...styles.link,
                ...(isActive ? styles.activeLink : {}),
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} style={isActive ? { color: 'var(--color-cyan)', filter: 'drop-shadow(0 0 5px var(--color-cyan))' } : {}} />
                  <span style={styles.linkText}>{item.name}</span>
                  {isActive && <span style={styles.activeIndicator}></span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div style={styles.footer}>
        <p className="mono-telemetry" style={styles.footerText}>ORBIT: ISS LEO</p>
        <p className="mono-telemetry" style={styles.footerText}>ALT: 418 KM</p>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: '260px',
    backgroundColor: '#090d16',
    borderRight: '1px solid rgba(59, 130, 246, 0.25)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: 11,
    padding: '24px 0',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    padding: '0 24px',
    marginBottom: '32px',
  },
  title: {
    fontSize: '1.2rem',
    color: 'var(--color-text-primary)',
    fontWeight: '800',
    lineHeight: '1.1',
    letterSpacing: '0.05em',
  },
  subtitle: {
    fontSize: '0.6rem',
    color: 'var(--color-cyan)',
    letterSpacing: '0.15em',
    fontWeight: '700',
  },
  radarContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '32px',
    padding: '0 24px',
  },
  radarRing: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    border: '1px solid rgba(0, 242, 254, 0.15)',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: 'rgba(0, 242, 254, 0.02)',
    marginBottom: '8px',
  },
  radarSweep: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    background: 'conic-gradient(from 0deg, rgba(0, 242, 254, 0.2) 0deg, transparent 90deg, transparent 360deg)',
    borderRadius: '50%',
    animation: 'spin 4s linear infinite',
  },
  radarCenter: {
    position: 'absolute',
    top: '47px',
    left: '47px',
    width: '6px',
    height: '6px',
    backgroundColor: 'var(--color-cyan)',
    borderRadius: '50%',
    boxShadow: '0 0 8px var(--color-cyan)',
  },
  radarLabel: {
    fontSize: '0.6rem',
    color: 'var(--color-text-secondary)',
    letterSpacing: '0.05em',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1,
    padding: '0 16px',
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 16px',
    color: 'var(--color-text-secondary)',
    textDecoration: 'none',
    fontSize: '0.85rem',
    borderRadius: '6px',
    transition: 'all 0.2s ease',
    position: 'relative',
    fontWeight: '500',
  },
  activeLink: {
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    color: 'var(--color-text-primary)',
    border: '1px solid rgba(59, 130, 246, 0.2)',
  },
  linkText: {
    marginLeft: '12px',
  },
  activeIndicator: {
    position: 'absolute',
    right: '12px',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-cyan)',
    boxShadow: '0 0 8px var(--color-cyan)',
  },
  footer: {
    padding: '0 24px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '16px',
  },
  footerText: {
    fontSize: '0.65rem',
    color: 'var(--color-text-secondary)',
    letterSpacing: '0.05em',
    lineHeight: '1.6',
  },
};

// Add raw CSS styling rules for spin animation inside standard styling sheet
if (typeof document !== 'undefined' && !document.getElementById('spin-keyframe')) {
  const styleTag = document.createElement('style');
  styleTag.id = 'spin-keyframe';
  styleTag.innerHTML = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  `;
  document.head.appendChild(styleTag);
}

export default Sidebar;
