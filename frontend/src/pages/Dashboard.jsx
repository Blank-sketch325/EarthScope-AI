import React from 'react';
import StatCard from '../components/StatCard';
import EventTable from '../components/EventTable';
import useApi from '../hooks/useApi';
import { getEvents } from '../api/api';
import { ShieldAlert, Flame, CloudLightning, Mountain, Droplets } from 'lucide-react';

function Dashboard() {
  const { data: events, loading, error } = useApi(getEvents);

  const totalCount = events ? events.length : 0;
  const wildfireCount = events ? events.filter(e => e.category?.toLowerCase() === 'wildfire').length : 0;
  const stormCount = events ? events.filter(e => e.category?.toLowerCase() === 'storm').length : 0;
  const volcanoCount = events ? events.filter(e => e.category?.toLowerCase() === 'volcano').length : 0;
  const floodCount = events ? events.filter(e => e.category?.toLowerCase() === 'flood').length : 0;

  return (
    <div style={styles.container}>
      <div style={styles.titleArea}>
        <h2 style={styles.pageTitle}>CRITICAL OPERATIONAL DASHBOARD</h2>
        <p className="mono-telemetry glow-aurora" style={styles.telemetryStatus}>
          // STATUS: ATMOSPHERIC DATA LINK ONLINE // INGEST RATE: 1.2 GB/S
        </p>
      </div>

      {error && (
        <div className="nasa-card border-red" style={styles.errorArea}>
          <span className="mono-telemetry glow-red">DOWNLINK EXCEPTION DETECTED: {error}</span>
        </div>
      )}

      <div style={styles.statsGrid}>
        <StatCard
          title="Total Active Events"
          value={totalCount}
          icon={ShieldAlert}
          colorClass="glow-aurora"
          borderClass="border-aurora"
          description="Global satellite scan alerts"
          loading={loading}
        />
        <StatCard
          title="Wildfires"
          value={wildfireCount}
          icon={Flame}
          colorClass="glow-red"
          borderClass="border-red"
          description="Thermal signature sensors active"
          loading={loading}
        />
        <StatCard
          title="Tropical Storms"
          value={stormCount}
          icon={CloudLightning}
          colorClass="glow-storm"
          borderClass="border-storm"
          description="Barometric pressure alerts"
          loading={loading}
        />
        <StatCard
          title="Volcanic Activity"
          value={volcanoCount}
          icon={Mountain}
          colorClass="glow-amber"
          borderClass="border-amber"
          description="Seismological ground telemetry"
          loading={loading}
        />
        <StatCard
          title="Flood Warnings"
          value={floodCount}
          icon={Droplets}
          colorClass="glow-green"
          borderClass="border-green"
          description="Hydrological station outputs"
          loading={loading}
        />
      </div>

      <EventTable events={events} loading={loading} />
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '24px' },
  titleArea: { borderBottom: '1px solid rgba(45, 212, 191, 0.12)', paddingBottom: '16px', marginBottom: '8px' },
  pageTitle: { fontSize: '1.4rem', color: 'var(--color-text-primary)', fontWeight: '700', letterSpacing: '0.05em' },
  telemetryStatus: { fontSize: '0.7rem', marginTop: '6px', letterSpacing: '0.05em' },
  errorArea: { padding: '16px', borderRadius: '6px', backgroundColor: 'rgba(239, 107, 77, 0.05)' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' },
};

export default Dashboard;
