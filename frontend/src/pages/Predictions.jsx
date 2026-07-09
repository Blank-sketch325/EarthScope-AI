import React from 'react';
import PredictionCard from '../components/PredictionCard';
import LineChart from '../charts/LineChart';
import useApi from '../hooks/useApi';
import { getPredictions } from '../api/api';
import { Brain, Cpu, Award } from 'lucide-react';

function Predictions() {
  const { data: predictions, loading, error } = useApi(getPredictions);

  const totalModels = predictions ? predictions.length : 0;
  const avgConfidence = predictions && predictions.length > 0
    ? (predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length).toFixed(1)
    : 0;
  const criticalRiskCount = predictions
    ? predictions.filter(p => p.riskLevel?.toLowerCase() === 'critical').length
    : 0;

  const forecastTrendData = {
    labels: ['T-10D', 'T-8D', 'T-6D', 'T-4D', 'T-2D', 'CURRENT'],
    values: [64, 70, 68, 78, 82, 85]
  };

  return (
    <div style={styles.container}>
      <div style={styles.titleArea}>
        <h2 style={styles.pageTitle}>MACHINE LEARNING PREDICTIVE CENTER</h2>
        <p className="mono-telemetry glow-cyan" style={styles.telemetryStatus}>
          // ACTIVE INFERENCE ENGINE: XGBOOST-CNN ENSEMBLE // QUANTUM-SIMULATION ACTIVE
        </p>
      </div>

      {error && (
        <div className="nasa-card border-red" style={styles.errorArea}>
          <span className="mono-telemetry glow-red">DOWNLINK EXCEPTION DETECTED: {error}</span>
        </div>
      )}

      <div style={styles.telemetryDashboard}>
        <div className="nasa-card border-cyan" style={styles.dashboardWidget}>
          <div style={styles.widgetHeader}>
            <span className="mono-telemetry" style={styles.widgetTitle}>ACTIVE MODEL ENGINES</span>
            <Brain size={18} className="glow-cyan" />
          </div>
          <h3 className="mono-telemetry glow-cyan" style={styles.widgetValue}>3</h3>
          <span className="mono-telemetry" style={styles.widgetMeta}>XGBoost // PyTorch CNN // Conv1D</span>
        </div>

        <div className="nasa-card border-amber" style={styles.dashboardWidget}>
          <div style={styles.widgetHeader}>
            <span className="mono-telemetry" style={styles.widgetTitle}>AVG MODEL CONFIDENCE</span>
            <Award size={18} className="glow-amber" />
          </div>
          <h3 className="mono-telemetry glow-amber" style={styles.widgetValue}>{avgConfidence}%</h3>
          <span className="mono-telemetry" style={styles.widgetMeta}>Composite verification value</span>
        </div>

        <div className="nasa-card border-red" style={styles.dashboardWidget}>
          <div style={styles.widgetHeader}>
            <span className="mono-telemetry" style={styles.widgetTitle}>CRITICAL PATHWAY ALERTS</span>
            <Cpu size={18} className="glow-red" />
          </div>
          <h3 className="mono-telemetry glow-red" style={styles.widgetValue}>{criticalRiskCount}</h3>
          <span className="mono-telemetry" style={styles.widgetMeta}>Extreme mitigation flags</span>
        </div>
      </div>

      <div style={styles.grid}>
        {loading ? (
          <div style={styles.loadingWrapper}>
            <span className="mono-telemetry glow-cyan animate-pulse">RUNNING MODEL INFERENCE...</span>
          </div>
        ) : predictions && predictions.map((pred) => (
          <PredictionCard key={pred.id} prediction={pred} />
        ))}
      </div>

      <div style={styles.chartRow}>
        <LineChart 
          title="PREDICTIVE CONFIDENCE INDEX TREND (HISTORICAL CONVERGENCE)" 
          data={forecastTrendData}
          loading={loading}
        />
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '24px' },
  titleArea: { borderBottom: '1px solid rgba(59, 130, 246, 0.15)', paddingBottom: '16px', marginBottom: '8px' },
  pageTitle: { fontSize: '1.4rem', color: 'var(--color-text-primary)', fontWeight: '700', letterSpacing: '0.05em' },
  telemetryStatus: { fontSize: '0.7rem', marginTop: '6px', letterSpacing: '0.05em' },
  errorArea: { padding: '16px', borderRadius: '6px', backgroundColor: 'rgba(239, 68, 68, 0.05)' },
  telemetryDashboard: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' },
  dashboardWidget: { padding: '16px', minHeight: '100px', display: 'flex', flexDirection: 'column', justifyContext: 'space-between' },
  widgetHeader: { display: 'flex', justifyContext: 'space-between', alignItems: 'center' },
  widgetTitle: { fontSize: '0.65rem', color: 'var(--color-text-secondary)', letterSpacing: '0.05em' },
  widgetValue: { fontSize: '1.8rem', fontWeight: 'bold', margin: '6px 0' },
  widgetMeta: { fontSize: '0.6rem', color: 'var(--color-text-secondary)', letterSpacing: '0.05em' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' },
  loadingWrapper: { gridColumn: '1 / -1', display: 'flex', justifyContext: 'center', alignItems: 'center', padding: '60px 0' },
  chartRow: { marginTop: '10px' },
};

export default Predictions;
