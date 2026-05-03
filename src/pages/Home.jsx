import React from 'react';
import { ShieldAlert, Activity, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-page fade-in">
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 className="gradient-text" style={{ fontSize: '4rem', marginBottom: '1rem', fontWeight: '800' }}>
          Emergency Vehicle Preemption System
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto', lineHeight: '1.6' }}>
          An intelligent acoustic detection system that listens for emergency vehicle sirens 
          and seamlessly manages traffic flow to reduce response times.
        </p>
      </div>

      <div className="dashboard-grid">
        <div className="card glass-panel">
          <h2><Activity color="#60a5fa" /> Real-time Detection</h2>
          <p>
            Utilizing advanced web audio APIs, our system continuously monitors environmental 
            audio to identify specific frequency signatures indicative of emergency sirens.
          </p>
          <Link to="/system" className="button-primary" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
            View System Live
          </Link>
        </div>

        <div className="card glass-panel">
          <h2><ShieldAlert color="#ef4444" /> Traffic Control</h2>
          <p>
            Upon detection of a siren, the system automatically interfaces with simulated 
            traffic signals, turning the light green to ensure a clear path for emergency responders.
          </p>
        </div>

        <div className="card glass-panel">
          <h2><Stethoscope color="#22c55e" /> Hospital Integration</h2>
          <p>
            Connects with local hospital databases to provide real-time updates on incoming 
            emergency vehicles, allowing medical staff to prepare in advance.
          </p>
          <Link to="/hospitals" className="button-primary" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
            View Network
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
