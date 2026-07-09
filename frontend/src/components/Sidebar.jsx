import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Globe as GlobeIcon, BarChart3, Brain, CloudSun } from 'lucide-react';

function Sidebar() {
  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Interactive Globe', path: '/map', icon: GlobeIcon },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: '🧠 AI Risk Engine', path: '/predictions', icon: Brain },
  ];

  return (
    <aside style={styles.sidebar}>
      <div style={styles.header}>
        <CloudSun className="glow-aurora" size={24} style={{ marginRight: '10px' }} />
        <div>
          <h1 style={styles.title}>EARTHSCOPE</h1>
          <p style={styles.subtitle}>ATMOSPHERIC INTELLIGENCE</p>
        </div>
      </div>

      <div style={styles.radarContainer}>
        <div style={styles.cloudBox}>
          <div style={styles.cloudLayer1}></div>
          <div style={styles.cloudLayer2}></div>
          <div style={styles.cloudLayer3}></div>
        </div>
        <span className="mono-telemetry" style={styles.radarLabel}>ATMOSPHERIC MONITORING ACTIVE</span>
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
                  <Icon size={18} style={isActive ? { color: 'var(--color-aurora)', filter: 'drop-shadow(0 0 5px var(--color-aurora))' } : {}} />
                  <span style={styles.linkText}>{item.name}</span>
                  {isActive && <span style={styles.activeIndicator}></span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div style={styles.footer}>
        <p className="mono-telemetry" style={styles.footerText}>FEED: NOAA / EONET</p>
        <p className="mono-telemetry" style={styles.footerText}>COVERAGE: GLOBAL</p>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: '260px',
    backgroundColor: '#0a0f1c',
    borderRight: '1px solid rgba(45, 212, 191, 0.18)',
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
    fontWeight: '700',
    lineHeight: '1.1',
    letterSpacing: '0.03em',
  },
  subtitle: {
    fontSize: '0.6rem',
    color: 'var(--color-aurora)',
    letterSpacing: '0.15em',
    fontWeight: '500',
  },
  radarContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '32px',
    padding: '0 24px',
  },
  cloudBox: {
    width: '100%',
    height: '60px',
    borderRadius: '8px',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: 'rgba(45, 212, 191, 0.02)',
    border: '1px solid rgba(45, 212, 191, 0.08)',
    marginBottom: '8px',
  },
  cloudLayer1: {
    position: 'absolute',
    width: '120px',
    height: '40px',
    borderRadius: '50%',
    background: 'radial-gradient(ellipse, rgba(45, 212, 191, 0.15) 0%, transparent 70%)',
    top: '5px',
    left: '-20px',
    filter: 'blur(10px)',
    animation: 'drift-cloud-1 12s ease-in-out infinite',
  },
  cloudLayer2: {
    position: 'absolute',
    width: '100px',
    height: '35px',
    borderRadius: '50%',
    background: 'radial-gradient(ellipse, rgba(125, 211, 252, 0.12) 0%, transparent 70%)',
    top: '18px',
    left: '60px',
    filter: 'blur(12px)',
    animation: 'drift-cloud-2 12s ease-in-out infinite',
  },
  cloudLayer3: {
    position: 'absolute',
    width: '90px',
    height: '30px',
    borderRadius: '50%',
    background: 'radial-gradient(ellipse, rgba(45, 212, 191, 0.10) 0%, transparent 70%)',
    top: '25px',
    left: '140px',
    filter: 'blur(14px)',
    animation: 'drift-cloud-3 12s ease-in-out infinite',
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
    backgroundColor: 'rgba(45, 212, 191, 0.06)',
    color: 'var(--color-text-primary)',
    border: '1px solid rgba(45, 212, 191, 0.15)',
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
    backgroundColor: 'var(--color-aurora)',
    boxShadow: '0 0 8px var(--color-aurora)',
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

// Inject keyframes for cloud-drift animations
if (typeof document !== 'undefined' && !document.getElementById('cloud-drift-keyframes')) {
  const styleTag = document.createElement('style');
  styleTag.id = 'cloud-drift-keyframes';
  styleTag.innerHTML = `
  @keyframes drift-cloud-1 {
    0%   { transform: translateX(-20px); opacity: 0.6; }
    50%  { transform: translateX(140px); opacity: 1; }
    100% { transform: translateX(-20px); opacity: 0.6; }
  }
  @keyframes drift-cloud-2 {
    0%   { transform: translateX(30px); opacity: 0.7; }
    50%  { transform: translateX(-60px); opacity: 1; }
    100% { transform: translateX(30px); opacity: 0.7; }
  }
  @keyframes drift-cloud-3 {
    0%   { transform: translateX(0px); opacity: 0.5; }
    50%  { transform: translateX(-100px); opacity: 0.9; }
    100% { transform: translateX(0px); opacity: 0.5; }
  }
  `;
  document.head.appendChild(styleTag);
}

export default Sidebar;
