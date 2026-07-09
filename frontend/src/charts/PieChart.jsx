import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

function PieChart({ data, title, loading }) {
  const chartData = {
    labels: data?.labels || ['WILDFIRES', 'STORMS', 'VOLCANOES', 'FLOODS'],
    datasets: [
      {
        data: data?.values || [0, 0, 0, 0],
        backgroundColor: [
          'rgba(239, 68, 68, 0.65)',
          'rgba(0, 242, 254, 0.65)',
          'rgba(245, 158, 11, 0.65)',
          'rgba(59, 130, 246, 0.65)',
        ],
        borderColor: [
          '#ef4444',
          '#00f2fe',
          '#f59e0b',
          '#3b82f6',
        ],
        borderWidth: 1.5,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#94a3b8',
          font: { family: 'Share Tech Mono', size: 11 },
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(9, 13, 22, 0.9)',
        titleFont: { family: 'Orbitron', size: 11 },
        bodyFont: { family: 'Share Tech Mono', size: 12 },
        borderColor: 'rgba(59, 130, 246, 0.4)',
        borderWidth: 1,
        padding: 10,
      },
    },
    cutout: '65%',
  };

  return (
    <div className="nasa-card" style={styles.card}>
      <div style={styles.header}>
        <h4 style={styles.title}>{title}</h4>
      </div>
      <div style={styles.chartWrapper}>
        {loading ? (
          <div style={styles.center}>
            <span className="mono-telemetry glow-cyan animate-pulse">RESOLVING GAUGES...</span>
          </div>
        ) : (
          <Doughnut data={chartData} options={options} />
        )}
      </div>
    </div>
  );
}

const styles = {
  card: { height: '300px', display: 'flex', flexDirection: 'column' },
  header: { marginBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '8px' },
  title: { fontSize: '0.85rem', color: 'var(--color-text-secondary)', letterSpacing: '0.05em' },
  chartWrapper: { flex: 1, position: 'relative', height: '100%' },
  center: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' },
};

export default PieChart;
