import React from 'react';
import LineChart from '../charts/LineChart';
import PieChart from '../charts/PieChart';
import useApi from '../hooks/useApi';
import { getEvents } from '../api/api';

function Analytics() {
  const { data: events, loading, error } = useApi(getEvents);

  const getCategoryData = () => {
    if (!events) return { labels: [], values: [] };
    const categories = ['wildfire', 'storm', 'volcano', 'flood'];
    const counts = categories.map(cat => 
      events.filter(e => e.category?.toLowerCase() === cat).length
    );
    return {
      labels: categories.map(cat => cat.toUpperCase()),
      values: counts
    };
  };

  const getMonthlyData = () => {
    if (!events) return { labels: [], values: [] };
    const sorted = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
    const monthlyMap = {};
    sorted.forEach(e => {
      if (!e.date) return;
      const dateObj = new Date(e.date);
      const monthLabel = dateObj.toLocaleString('en-US', { month: 'short', year: '2-digit' }).toUpperCase();
      monthlyMap[monthLabel] = (monthlyMap[monthLabel] || 0) + 1;
    });

    return {
      labels: Object.keys(monthlyMap),
      values: Object.values(monthlyMap)
    };
  };

  const getRegionData = () => {
    if (!events) return { labels: [], values: [] };
    const regionCounts = { 'NORTH AMERICA': 0, 'EUROPE': 0, 'ASIA': 0, 'SOUTH AMERICA': 0, 'OCEANIA': 0, 'OTHER': 0 };
    events.forEach(e => {
      if (!e.location || e.location.length !== 2) {
        regionCounts['OTHER']++;
        return;
      }
      const [lat, lng] = e.location;
      if (lat > 10 && lng > -170 && lng < -50) regionCounts['NORTH AMERICA']++;
      else if (lat > 35 && lng > -10 && lng < 40) regionCounts['EUROPE']++;
      else if (lat > 5 && lng > 40 && lng < 180) regionCounts['ASIA']++;
      else if (lat < 10 && lng > -90 && lng < -30) regionCounts['SOUTH AMERICA']++;
      else if (lat < 0 && lng > 110 && lng < 180) regionCounts['OCEANIA']++;
      else regionCounts['OTHER']++;
    });

    const labels = [];
    const values = [];
    Object.entries(regionCounts).forEach(([region, count]) => {
      if (count > 0) {
        labels.push(region);
        values.push(count);
      }
    });
    return { labels, values };
  };

  return (
    <div style={styles.container}>
      <div style={styles.titleArea}>
        <h2 style={styles.pageTitle}>ANALYTICAL METRICS CENTER</h2>
        <p className="mono-telemetry glow-cyan" style={styles.telemetryStatus}>
          // GEO-SPATIAL ANOMALY REPORTING & STATISTICAL METRICS
        </p>
      </div>

      {error && (
        <div className="nasa-card border-red" style={styles.errorArea}>
          <span className="mono-telemetry glow-red">DOWNLINK EXCEPTION DETECTED: {error}</span>
        </div>
      )}

      <div style={styles.row}>
        <LineChart 
          title="ACTIVE ANOMALIES DETECTED PER MONTH (TIME-SERIES)" 
          data={getMonthlyData()} 
          loading={loading}
        />
      </div>

      <div style={styles.grid}>
        <PieChart 
          title="EVENT DISTRIBUTIONS BY INCIDENT TYPE" 
          data={getCategoryData()} 
          loading={loading}
        />
        <PieChart 
          title="GEO-ACCUMULATION SHARE BY REGION" 
          data={getRegionData()} 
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
  row: { width: '100%' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' },
};

export default Analytics;
