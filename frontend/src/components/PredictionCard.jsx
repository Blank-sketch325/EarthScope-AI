import React from 'react';
import { Flame, CloudLightning, Activity, Droplets, AlertTriangle } from 'lucide-react';

function PredictionCard({ prediction }) {
  const { title, region, category, confidence, riskLevel, date, details } = prediction;

  const getCategoryIcon = () => {
    switch (category?.toLowerCase()) {
      case 'wildfire': return Flame;
      case 'storm': return CloudLightning;
      case 'volcano': return Activity;
      case 'flood': return Droplets;
      default: return AlertTriangle;
    }
  };

  const getCategoryColorClass = () => {
    switch (category?.toLowerCase()) {
      case 'wildfire': return 'glow-red border-red';
      case 'storm': return 'glow-cyan border-cyan';
      case 'volcano': return 'glow-amber border-amber';
      case 'flood': return 'glow-blue border-blue';
      default: return 'glow-green border-green';
    }
  };

  const getRiskStyle = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'critical': return { color: 'var(--color-red)', borderColor: 'rgba(239, 68, 68, 0.4)', backgroundColor: 'rgba(239, 68, 68, 0.08)' };
      case 'high': return { color: 'var(--color-amber)', borderColor: 'rgba(245, 158, 11, 0.4)', backgroundColor: 'rgba(245, 158, 11, 0.08)' };
      case 'medium': return { color: 'var(--color-blue)', borderColor: 'rgba(59, 130, 246, 0.4)', backgroundColor: 'rgba(59, 130, 246, 0.08)' };
      default: return { color: 'var(--color-green)', borderColor: 'rgba(16, 185, 129, 0.4)', backgroundColor: 'rgba(16, 185, 129, 0.08)' };
    }
  };

  const Icon = getCategoryIcon();
  const themeClass = getCategoryColorClass();

  return (
    <div className={`nasa-card ${themeClass.split(' ')[1]}`} style={styles.card}>
      <div style={styles.header}>
        <div style={styles.categoryBadge}>
          <Icon size={16} className={themeClass.split(' ')[0]} style={{ marginRight: '6px' }} />
          <span className="mono-telemetry" style={styles.categoryText}>{category}</span>
        </div>
        <span className="mono-telemetry" style={{ ...styles.riskBadge, ...getRiskStyle(riskLevel) }}>
          {riskLevel?.toUpperCase()} RISK
        </span>
      </div>

      <div style={styles.body}>
        <h3 style={styles.title}>{title}</h3>
        <p className="mono-telemetry" style={styles.region}>
          REGION: {region?.toUpperCase()} // WINDOW: {date?.toUpperCase()}
        </p>
        <p style={styles.details}>{details}</p>
      </div>

      <div style={styles.confidenceSection}>
        <div style={styles.confidenceLabels}>
          <span className="mono-telemetry" style={styles.confidenceTitle}>ML_MODEL_CONFIDENCE:</span>
          <span className={`mono-telemetry ${themeClass.split(' ')[0]}`} style={styles.confidenceValue}>
            {confidence}%
          </span>
        </div>
        <div style={styles.progressBarBg}>
          <div 
            style={{
              ...styles.progressBarFill,
              width: `${confidence}%`,
              backgroundColor: getCategoryColor(category),
              boxShadow: `0 0 8px ${getCategoryColor(category)}`
            }}
          ></div>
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
  card: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px', height: '100%' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  categoryBadge: { display: 'flex', alignItems: 'center', padding: '4px 8px', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '4px', backgroundColor: 'rgba(255, 255, 255, 0.02)' },
  categoryText: { fontSize: '0.65rem', color: 'var(--color-text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  riskBadge: { fontSize: '0.65rem', padding: '4px 10px', borderRadius: '4px', border: '1.5px solid transparent', fontWeight: 'bold', letterSpacing: '0.05em' },
  body: { flex: 1, marginBottom: '20px' },
  title: { fontSize: '1rem', fontWeight: '600', color: '#ffffff', lineHeight: '1.4', marginBottom: '6px' },
  region: { fontSize: '0.7rem', color: 'var(--color-text-secondary)', marginBottom: '12px', letterSpacing: '0.05em' },
  details: { fontSize: '0.8rem', color: 'var(--color-text-secondary)', lineHeight: '1.5' },
  confidenceSection: { borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '16px' },
  confidenceLabels: { display: 'flex', justifyContext: 'space-between', alignItems: 'center', marginBottom: '8px' },
  confidenceTitle: { fontSize: '0.65rem', color: 'var(--color-text-secondary)', letterSpacing: '0.05em' },
  confidenceValue: { fontSize: '0.85rem', fontWeight: 'bold' },
  progressBarBg: { width: '100%', height: '6px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '3px', overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: '3px', transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' },
};

export default PredictionCard;
