import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

function LineChart({ data, title, loading }) {
  const chartData = {
    labels: data?.labels || ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'],
    datasets: [
      {
        label: title || 'Telemetry Trend',
        data: data?.values || [0, 0, 0, 0, 0, 0],
        borderColor: '#00f2fe',
        backgroundColor: 'rgba(0, 242, 254, 0.05)',
        borderWidth: 2,
        pointBackgroundColor: '#00f2fe',
        pointBorderColor: '#ffffff',
        pointHoverBackgroundColor: '#ffffff',
        pointHoverBorderColor: '#00f2fe',
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(9, 13, 22, 0.9)',
        titleFont: { family: 'Orbitron', size: 11 },
        bodyFont: { family: 'Share Tech Mono', size: 12 },
        borderColor: 'rgba(59, 130, 246, 0.4)',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: { color: '#94a3b8', font: { family: 'Share Tech Mono', size: 10 } },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: { color: '#94a3b8', font: { family: 'Share Tech Mono', size: 10 } },
      },
    },
  };

  return (
    <div className="nasa-card" style={styles.card}>
      <div style={styles.header}>
        <h4 style={styles.title}>{title}</h4>
      </div>
      <div style={styles.chartWrapper}>
        {loading ? (
          <div style={styles.center}>
            <span className="mono-telemetry glow-cyan animate-pulse">RENDERING TELEMETRY...</span>
          </div>
        ) : (
          <Line data={chartData} options={options} />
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

export default LineChart;
