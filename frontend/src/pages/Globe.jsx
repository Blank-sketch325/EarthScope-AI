import React, { useState, useEffect, useRef, useCallback } from 'react';
import Earth from '../globe/Earth';
import CesiumGlobe from '../globe/CesiumGlobe';
import useApi from '../hooks/useApi';
import { getEvents, getEventsInViewport, getFireHotspots } from '../api/api';
import { 
  Shield, Flame, CloudLightning, Activity, Droplets, 
  SlidersHorizontal, Globe as GlobeIcon, Thermometer, 
  Wind, CloudRain, Cloud, Compass, Layers, Map, Eye,
  RefreshCw, Brain
} from 'lucide-react';

function Globe() {
  // Initial load: all events (used for 2D map and as initial 3D data)
  const { data: allEvents, loading, error } = useApi(getEvents);
  
  // Viewport-filtered events for 3D mode (null = use allEvents)
  const [viewportEvents, setViewportEvents] = useState(null);
  const [viewportLoading, setViewportLoading] = useState(false);
  
  const [hotspots, setHotspots] = useState([]);
  const [is3D, setIs3D] = useState(false);

  // Layer toggles state
  const [activeDisasters, setActiveDisasters] = useState({
    wildfire: true,
    cyclone: true,
    flood: true,
    volcano: true,
    earthquake: true,
    drought: true,
  });

  const [activeWeather, setActiveWeather] = useState({
    temperature: false,
    wind: false,
    rain: false,
    clouds: false,
    humidity: false,
    pressure: false,
  });

  const [activeSatellite, setActiveSatellite] = useState('trueColor');

  // AI Risk Prediction Layer States
  const [wildfireRiskEnabled, setWildfireRiskEnabled] = useState(false);
  const [wildfireRiskOpacity, setWildfireRiskOpacity] = useState(0.6);
  const [clickedCell, setClickedCell] = useState(null);

  // Reference key to trigger grid re-fetch
  const [refreshKey, setRefreshKey] = useState(0);

  // The events to display: viewport-filtered in 3D, all in 2D
  const activeEvents = (is3D && viewportEvents) ? viewportEvents : allEvents;

  useEffect(() => {
    if (activeEvents && activeEvents.length > 0) {
      getFireHotspots(activeEvents).then(setHotspots);
    }
  }, [activeEvents]);

  // When switching from 3D back to 2D, clear viewport state
  useEffect(() => {
    if (!is3D) {
      setViewportEvents(null);
    }
  }, [is3D]);

  // Auto-refresh predictions every 30 minutes
  useEffect(() => {
    if (!wildfireRiskEnabled) return;
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1);
    }, 30 * 60 * 1000); // 30 minutes
    return () => clearInterval(interval);
  }, [wildfireRiskEnabled]);

  // Handler for CesiumGlobe viewport changes — fetches events from server with bbox
  const handleViewportChange = useCallback(async (bounds) => {
    if (!bounds) return;
    setViewportLoading(true);
    try {
      const result = await getEventsInViewport(bounds);
      setViewportEvents(result.events);
    } catch (err) {
      console.error('[Globe] Viewport fetch failed:', err);
    } finally {
      setViewportLoading(false);
    }
  }, []);

  // Filter events based on active disaster type toggles
  const filteredEvents = activeEvents 
    ? activeEvents.filter(e => {
        let cat = e.category?.toLowerCase();
        if (cat === 'storm') cat = 'cyclone';
        return activeDisasters[cat] !== false;
      })
    : [];

  const filteredHotspots = activeDisasters.wildfire ? hotspots : [];

  const toggleDisaster = (id) => {
    setActiveDisasters(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleWeather = (id) => {
    setActiveWeather(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRefreshGrid = () => {
    setRefreshKey(prev => prev + 1);
    setClickedCell(null);
  };

  return (
    <div style={styles.container}>
      {/* Map Control Dashboard Panel */}
      <div className="nasa-card" style={styles.panel}>
        <div style={styles.panelHeader}>
          <SlidersHorizontal size={18} className="glow-cyan" style={{ marginRight: '8px' }} />
          <h3 style={styles.panelTitle}>EARTH_CONTROL_PANEL</h3>
        </div>

        {/* 2D / 3D Projection Toggle */}
        <div style={styles.toggleRow}>
          <button 
            className="nasa-btn" 
            onClick={() => {
              setIs3D(!is3D);
              setClickedCell(null);
            }} 
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <GlobeIcon size={14} className="glow-cyan" />
            <span className="mono-telemetry">
              {is3D ? 'PROJECTION: 3D GLOBE' : 'PROJECTION: 2D FLATMAP'}
            </span>
          </button>
        </div>

        {/* Scrollable controls wrapper */}
        <div style={styles.scrollArea}>
          
          {/* Section: AI Prediction Risk Grid */}
          {is3D && (
            <div style={styles.section}>
              <h4 className="mono-telemetry" style={styles.sectionTitle}>
                <Brain size={12} className="glow-cyan" style={{ marginRight: '6px' }} /> AI_RISK_PREDICTION
              </h4>
              <div style={styles.checkboxGroup}>
                <button
                  onClick={() => {
                    setWildfireRiskEnabled(!wildfireRiskEnabled);
                    setClickedCell(null);
                  }}
                  style={{
                    ...styles.toggleBtn,
                    ...(wildfireRiskEnabled ? styles.toggleBtnActive : {})
                  }}
                >
                  <Flame size={12} style={{ color: wildfireRiskEnabled ? 'var(--color-red)' : 'var(--color-text-secondary)', marginRight: '8px' }} />
                  <span className="mono-telemetry" style={styles.btnText}>Wildfire Risk Heatmap</span>
                  {wildfireRiskEnabled && <span style={{ ...styles.indicatorDot, backgroundColor: 'var(--color-red)', boxShadow: '0 0 6px var(--color-red)' }}></span>}
                </button>
              </div>

              {wildfireRiskEnabled && (
                <div style={styles.riskControls}>
                  <div style={styles.sliderGroup}>
                    <label style={styles.sliderLabel} className="mono-telemetry">Grid Opacity: {(wildfireRiskOpacity * 100).toFixed(0)}%</label>
                    <input 
                      type="range" 
                      min="0.1" 
                      max="1.0" 
                      step="0.05" 
                      value={wildfireRiskOpacity} 
                      onChange={(e) => setWildfireRiskOpacity(parseFloat(e.target.value))}
                      style={styles.slider}
                    />
                  </div>
                  <button 
                    className="nasa-btn" 
                    onClick={handleRefreshGrid}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '6px' }}
                  >
                    <RefreshCw size={12} className="glow-cyan" />
                    <span className="mono-telemetry" style={{ fontSize: '0.65rem' }}>FORCE_GRID_REFRESH</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Section: Satellite Layers */}
          {is3D && (
            <div style={styles.section}>
              <h4 className="mono-telemetry" style={styles.sectionTitle}>
                <Layers size={12} className="glow-cyan" style={{ marginRight: '6px' }} /> SATELLITE_IMAGERY
              </h4>
              <div style={styles.radioGroup}>
                {[
                  { id: 'trueColor', label: 'True Color' },
                  { id: 'blueMarble', label: 'Blue Marble' },
                  { id: 'nightLights', label: 'Night Lights' },
                  { id: 'street', label: 'Street Map' },
                  { id: 'hybrid', label: 'Hybrid Map' },
                  { id: 'terrain', label: '3D Terrain Map' },
                ].map(opt => (
                  <label key={opt.id} style={styles.radioLabel}>
                    <input 
                      type="radio" 
                      name="satellite" 
                      checked={activeSatellite === opt.id} 
                      onChange={() => setActiveSatellite(opt.id)}
                      style={styles.radioInput}
                    />
                    <span className="mono-telemetry" style={activeSatellite === opt.id ? styles.radioTextActive : styles.radioText}>
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Section: Weather Layers */}
          {is3D && (
            <div style={styles.section}>
              <h4 className="mono-telemetry" style={styles.sectionTitle}>
                <Compass size={12} className="glow-cyan" style={{ marginRight: '6px' }} /> WEATHER_LAYERS
              </h4>
              <div style={styles.checkboxGroup}>
                {[
                  { id: 'temperature', label: 'Temperature (AIRS)', icon: Thermometer, color: 'var(--color-red)' },
                  { id: 'wind', label: 'Wind Speed', icon: Wind, color: 'var(--color-cyan)' },
                  { id: 'rain', label: 'Rain (IMERG)', icon: CloudRain, color: 'var(--color-blue)' },
                  { id: 'clouds', label: 'Cloud Fraction', icon: Cloud, color: '#e2e8f0' },
                  { id: 'humidity', label: 'Humidity', icon: Droplets, color: 'var(--color-cyan)' },
                  { id: 'pressure', label: 'Sea Level Pressure', icon: Compass, color: 'var(--color-amber)' },
                ].map(opt => {
                  const Icon = opt.icon;
                  const isChecked = activeWeather[opt.id];
                  return (
                    <button
                      key={opt.id}
                      onClick={() => toggleWeather(opt.id)}
                      style={{
                        ...styles.toggleBtn,
                        ...(isChecked ? styles.toggleBtnActive : {})
                      }}
                    >
                      <Icon size={12} style={{ color: isChecked ? opt.color : 'var(--color-text-secondary)', marginRight: '8px' }} />
                      <span className="mono-telemetry" style={styles.btnText}>{opt.label}</span>
                      {isChecked && <span style={{ ...styles.indicatorDot, backgroundColor: opt.color, boxShadow: `0 0 6px ${opt.color}` }}></span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section: Disaster Layers */}
          <div style={styles.section}>
            <h4 className="mono-telemetry" style={styles.sectionTitle}>
              <Shield size={12} className="glow-cyan" style={{ marginRight: '6px' }} /> DISASTER_LAYERS
            </h4>
            <div style={styles.checkboxGroup}>
              {[
                { id: 'wildfire', label: 'Wildfires', icon: Flame, color: 'var(--color-red)' },
                { id: 'cyclone', label: 'Cyclones (Storms)', icon: CloudLightning, color: 'var(--color-cyan)' },
                { id: 'volcano', label: 'Volcanoes', icon: Activity, color: 'var(--color-amber)' },
                { id: 'flood', label: 'Floods', icon: Droplets, color: 'var(--color-blue)' },
                { id: 'earthquake', label: 'Earthquakes', icon: Shield, color: 'var(--color-green)' },
                { id: 'drought', label: 'Droughts', icon: Compass, color: '#f59e0b' },
              ].map(opt => {
                const Icon = opt.icon;
                const isChecked = activeDisasters[opt.id];
                return (
                  <button
                    key={opt.id}
                    onClick={() => toggleDisaster(opt.id)}
                    style={{
                      ...styles.toggleBtn,
                      ...(isChecked ? styles.toggleBtnActive : {})
                    }}
                  >
                    <Icon size={12} style={{ color: isChecked ? opt.color : 'var(--color-text-secondary)', marginRight: '8px' }} />
                    <span className="mono-telemetry" style={styles.btnText}>{opt.label}</span>
                    {isChecked && <span style={{ ...styles.indicatorDot, backgroundColor: opt.color, boxShadow: `0 0 6px ${opt.color}` }}></span>}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Legend */}
        <div style={styles.legend}>
          <h4 className="mono-telemetry" style={styles.legendTitle}>TELEMETRY_LEGEND</h4>
          <div style={styles.legendGrid}>
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, backgroundColor: 'var(--color-red)' }}></span>
              <span className="mono-telemetry" style={styles.legendLabel}>Thermal (Wildfire)</span>
            </div>
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, backgroundColor: 'var(--color-cyan)' }}></span>
              <span className="mono-telemetry" style={styles.legendLabel}>Barometric (Storm/Cyclone)</span>
            </div>
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, backgroundColor: 'var(--color-amber)' }}></span>
              <span className="mono-telemetry" style={styles.legendLabel}>Seismic (Volcano)</span>
            </div>
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, backgroundColor: 'var(--color-blue)' }}></span>
              <span className="mono-telemetry" style={styles.legendLabel}>Hydrological (Flood)</span>
            </div>
            <div style={styles.legendItem}>
              <span style={{ ...styles.legendDot, backgroundColor: 'var(--color-green)' }}></span>
              <span className="mono-telemetry" style={styles.legendLabel}>Geodynamic (Earthquake)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Map Container */}
      <div style={styles.mapContainer}>
        {loading ? (
          <div style={styles.loadingWrapper}>
            <span className="mono-telemetry glow-cyan animate-pulse">ESTABLISHING DUPLEX LINK...</span>
          </div>
        ) : error ? (
          <div style={styles.loadingWrapper}>
            <span className="mono-telemetry glow-red">GPS SIGNAL LOST: {error}</span>
          </div>
        ) : is3D ? (
          <CesiumGlobe 
            events={filteredEvents} 
            hotspots={filteredHotspots} 
            activeSatellite={activeSatellite}
            activeWeather={activeWeather}
            activeDisasters={activeDisasters}
            wildfireRiskEnabled={wildfireRiskEnabled}
            wildfireRiskOpacity={wildfireRiskOpacity}
            onCellClick={setClickedCell}
            onViewportChange={handleViewportChange}
            refreshTrigger={refreshKey}
          />
        ) : (
          <Earth events={filteredEvents} hotspots={filteredHotspots} />
        )}

        {/* Floating Side Panel for Clicked Cell Details */}
        {is3D && clickedCell && (
          <div className="nasa-card" style={styles.sidePanel}>
            <div style={styles.sidePanelHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Brain size={14} className="glow-cyan" />
                <h3 style={styles.sidePanelTitle}>AI_RISK_METRICS // WILDFIRE</h3>
              </div>
              <button style={styles.closeBtn} onClick={() => setClickedCell(null)}>×</button>
            </div>
            
            <div style={styles.sidePanelBody}>
              {/* Risk Badge */}
              <div style={styles.metricRow}>
                <span style={styles.metricLabel} className="mono-telemetry">HAZARD_RISK:</span>
                <span style={{ 
                  ...styles.riskBadge, 
                  backgroundColor: clickedCell.risk === 'Extreme' ? 'rgba(239, 68, 68, 0.15)' :
                                   clickedCell.risk === 'High' ? 'rgba(249, 115, 22, 0.15)' :
                                   clickedCell.risk === 'Moderate' ? 'rgba(234, 179, 8, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                  color: clickedCell.risk === 'Extreme' ? 'var(--color-red)' :
                         clickedCell.risk === 'High' ? 'var(--color-amber)' :
                         clickedCell.risk === 'Moderate' ? '#eab308' : 'var(--color-green)',
                  borderColor: clickedCell.risk === 'Extreme' ? 'var(--color-red)' :
                               clickedCell.risk === 'High' ? 'var(--color-amber)' :
                               clickedCell.risk === 'Moderate' ? '#eab308' : 'var(--color-green)'
                }}>
                  {clickedCell.risk.toUpperCase()}
                </span>
              </div>

              {/* Stats Grid */}
              <div style={styles.statsGrid}>
                <div style={styles.statBox}>
                  <span style={styles.statLabel}>PROBABILITY</span>
                  <span style={styles.statVal} className="glow-cyan">{(clickedCell.probability * 100).toFixed(0)}%</span>
                </div>
                <div style={styles.statBox}>
                  <span style={styles.statLabel}>CONFIDENCE</span>
                  <span style={styles.statVal} className="glow-amber">{(clickedCell.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>

              {/* Coordinates and Timestamp */}
              <div style={styles.infoList}>
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>COORDINATES:</span>
                  <span style={styles.infoVal} className="mono-telemetry">
                    {clickedCell.latitude.toFixed(4)}°N, {clickedCell.longitude.toFixed(4)}°E
                  </span>
                </div>
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>TELEMETRY_REFRESH:</span>
                  <span style={styles.infoVal} className="mono-telemetry">
                    {new Date(clickedCell.lastUpdate).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {/* Top Contributing Factors */}
              <div style={styles.factorSection}>
                <h4 style={styles.sectionHeading}>CONTRIBUTING_ENVIRONMENTAL_FACTORS</h4>
                <ul style={styles.factorList}>
                  {clickedCell.explanation.map((exp, idx) => (
                    <li key={idx} style={styles.factorItem}>
                      <span style={{ ...styles.bulletDot, backgroundColor: clickedCell.risk === 'Extreme' || clickedCell.risk === 'High' ? 'var(--color-red)' : 'var(--color-cyan)' }}></span>
                      <span style={styles.factorText}>{exp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Feature weights progress bars */}
              <div style={styles.factorSection}>
                <h4 style={styles.sectionHeading}>MODEL_FEATURE_WEIGHTS</h4>
                <div style={styles.weightsList}>
                  {Object.entries(clickedCell.featureImportance).map(([feat, weight]) => (
                    <div key={feat} style={styles.weightItem}>
                      <div style={styles.weightLabels}>
                        <span style={styles.weightName}>{feat.toUpperCase().replace('_', ' ')}</span>
                        <span style={styles.weightVal}>{(weight * 100).toFixed(0)}%</span>
                      </div>
                      <div style={styles.barContainer}>
                        <div style={{ ...styles.barFill, width: `${weight * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', height: 'calc(100vh - 112px)', gap: '20px', position: 'relative' },
  panel: { width: '320px', display: 'flex', flexDirection: 'column', height: '100%', padding: '20px', zIndex: 5 },
  panelHeader: { display: 'flex', alignItems: 'center', marginBottom: '10px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '8px' },
  panelTitle: { fontSize: '0.9rem', color: 'var(--color-text-primary)', letterSpacing: '0.05em' },
  toggleRow: { marginBottom: '16px' },
  scrollArea: { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', paddingRight: '4px' },
  section: { display: 'flex', flexDirection: 'column', gap: '8px' },
  sectionTitle: { fontSize: '0.7rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '4px' },
  radioGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  radioLabel: { display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' },
  radioInput: { accentColor: 'var(--color-cyan)' },
  radioText: { fontSize: '0.75rem', color: 'var(--color-text-secondary)' },
  radioTextActive: { fontSize: '0.75rem', color: 'var(--color-cyan)', fontWeight: 'bold' },
  checkboxGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  toggleBtn: { display: 'flex', alignItems: 'center', padding: '8px 12px', backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(59, 130, 246, 0.15)', borderRadius: '4px', color: 'var(--color-text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s ease', position: 'relative' },
  toggleBtnActive: { backgroundColor: 'rgba(59, 130, 246, 0.08)', borderColor: 'var(--color-cyan)', color: 'var(--color-text-primary)' },
  btnText: { fontSize: '0.75rem', fontWeight: '500' },
  indicatorDot: { position: 'absolute', right: '12px', width: '6px', height: '6px', borderRadius: '50%' },
  riskControls: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '10px', backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px dashed rgba(255, 255, 255, 0.05)', borderRadius: '4px', marginTop: '4px' },
  sliderGroup: { display: 'flex', flexDirection: 'column', gap: '4px' },
  sliderLabel: { fontSize: '0.65rem', color: 'var(--color-text-secondary)' },
  slider: { width: '100%', accentColor: 'var(--color-cyan)', cursor: 'pointer', height: '4px' },
  legend: { marginTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' },
  legendTitle: { fontSize: '0.7rem', color: 'var(--color-text-secondary)', marginBottom: '10px' },
  legendGrid: { display: 'flex', flexDirection: 'column', gap: '8px' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '8px' },
  legendDot: { width: '8px', height: '8px', borderRadius: '50%' },
  legendLabel: { fontSize: '0.65rem', color: 'var(--color-text-primary)' },
  mapContainer: { flex: 1, height: '100%', position: 'relative' },
  loadingWrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', backgroundColor: 'var(--bg-nebula-card)', borderRadius: '8px', border: '1px solid var(--border-glow)' },
  
  // Floating AI Risk Details Panel Styles
  sidePanel: { position: 'absolute', top: '20px', right: '20px', width: '320px', padding: '16px', zIndex: 10, display: 'flex', flexDirection: 'column', maxHeight: '90%', overflowY: 'auto' },
  sidePanelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '8px', marginBottom: '12px' },
  sidePanelTitle: { fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-primary)', letterSpacing: '0.05em' },
  closeBtn: { background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontSize: '1.2rem', cursor: 'pointer', lineHeight: 1 },
  sidePanelBody: { display: 'flex', flexDirection: 'column', gap: '14px' },
  metricRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  metricLabel: { fontSize: '0.7rem', color: 'var(--color-text-secondary)' },
  riskBadge: { padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold', border: '1px solid' },
  statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  statBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px', backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '4px' },
  statLabel: { fontSize: '0.55rem', color: 'var(--color-text-secondary)', letterSpacing: '0.05em', marginBottom: '4px' },
  statVal: { fontSize: '1.2rem', fontWeight: 'bold', fontFamily: 'Share Tech Mono' },
  infoList: { display: 'flex', flexDirection: 'column', gap: '6px', padding: '8px', backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '1px dashed rgba(255, 255, 255, 0.03)', borderRadius: '4px' },
  infoItem: { display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem' },
  infoLabel: { color: 'var(--color-text-secondary)' },
  infoVal: { color: 'var(--color-text-primary)', fontWeight: 'bold' },
  factorSection: { display: 'flex', flexDirection: 'column', gap: '6px' },
  sectionHeading: { fontSize: '0.6rem', color: 'var(--color-text-secondary)', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255, 255, 255, 0.04)', paddingBottom: '3px' },
  factorList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' },
  factorItem: { display: 'flex', alignItems: 'flex-start', gap: '8px' },
  bulletDot: { width: '4px', height: '4px', borderRadius: '50%', marginTop: '5px', flexShrink: 0 },
  factorText: { fontSize: '0.68rem', color: 'var(--color-text-primary)', lineHeight: '1.3' },
  weightsList: { display: 'flex', flexDirection: 'column', gap: '6px' },
  weightItem: { display: 'flex', flexDirection: 'column', gap: '3px' },
  weightLabels: { display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem' },
  weightName: { color: 'var(--color-text-secondary)' },
  weightVal: { color: 'var(--color-cyan)', fontWeight: 'bold' },
  barContainer: { height: '3px', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: '2px', overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: 'var(--color-cyan)', borderRadius: '2px' }
};

export default Globe;
