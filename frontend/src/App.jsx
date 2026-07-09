import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Globe from './pages/Globe';
import Analytics from './pages/Analytics';
import Predictions from './pages/Predictions';

function App() {
  return (
    <Router>
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-deep-space)' }}>
        <Sidebar />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Navbar />
          <main className="content-area">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/map" element={<Globe />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/predictions" element={<Predictions />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
