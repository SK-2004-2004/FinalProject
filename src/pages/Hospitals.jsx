import React, { useState, useEffect } from 'react';
import { Building2, MapPin, Phone, CheckCircle2, X } from 'lucide-react';

const Hospitals = () => {
  const [hospitalsData, setHospitalsData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState(null);

  const fetchHospitals = () => {
    fetch('http://localhost:3000/api/hospitals')
      .then(res => res.json())
      .then(data => {
        setHospitalsData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch hospitals:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const handleNotify = async (hospitalName) => {
    try {
      const response = await fetch('http://localhost:3000/api/hospitals/notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ hospitalName })
      });
      
      if (response.ok) {
        // Show confirmation modal
        const currentTime = new Date().toLocaleString();
        setModalData({ name: hospitalName, time: currentTime });
        setShowModal(true);
        
        // Refresh hospital data to see 'Alerted' status
        fetchHospitals();
      } else {
        console.error("Failed to notify");
      }
    } catch (err) {
      console.error("Error notifying hospital:", err);
    }
  };

  return (
    <div className="hospitals-page fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Connected Hospitals</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Real-time status of medical facilities in the emergency network.
        </p>
      </div>

      <div className="dashboard-grid">
        {hospitalsData.map((hospital, index) => (
          <div key={index} className="card glass-panel" style={{ position: 'relative', overflow: 'hidden' }}>
            {hospital.status === 'Alerted' && (
              <div style={{ position: 'absolute', top: 0, right: 0, padding: '0.25rem 1rem', background: 'rgba(255,42,42,0.2)', borderBottomLeftRadius: '8px', color: '#ff2a2a', fontSize: '0.8rem', fontWeight: 'bold' }}>
                ACTIVE ALERT
              </div>
            )}
            <h2><Building2 color="var(--accent-violet)" /> {hospital.name}</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={16} /> Distance
                </span>
                <strong>{hospital.distance}</strong>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Activity size={16} /> Status
                </span>
                <span style={{ 
                  color: hospital.status === 'Alerted' ? 'var(--red-light)' : 'var(--green-light)',
                  fontWeight: 'bold',
                  textShadow: hospital.status === 'Alerted' ? '0 0 10px rgba(255,42,42,0.5)' : 'none'
                }}>
                  {hospital.status}
                </span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Phone size={16} /> ER Wait Time
                </span>
                <strong>{hospital.waitTime}</strong>
              </div>
            </div>
            
            <button 
              className="button-primary" 
              style={{ marginTop: '1rem', width: '100%', justifyContent: 'center' }}
              onClick={() => handleNotify(hospital.name)}
            >
              EVPA NOTIFY
            </button>
          </div>
        ))}
      </div>

      {/* Confirmation Modal */}
      {showModal && modalData && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', 
          backgroundColor: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(10px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999
        }}>
          <div className="glass-panel fade-in" style={{ 
            maxWidth: '500px', width: '90%', padding: '2.5rem', textAlign: 'center',
            border: '1px solid rgba(16, 185, 129, 0.3)', boxShadow: '0 0 40px rgba(16, 185, 129, 0.2)'
          }}>
            <CheckCircle2 size={64} color="var(--accent-emerald)" style={{ marginBottom: '1rem' }} />
            <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', color: 'white' }}>Notification Sent!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '2rem' }}>
              EVPA override confirmed and logged to the central database.
            </p>
            
            <div style={{ background: 'rgba(0,0,0,0.4)', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', textAlign: 'left' }}>
              <div style={{ marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Hospital:</span>
                <strong style={{ display: 'block', color: 'white', fontSize: '1.2rem' }}>{modalData.name}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Timestamp logged:</span>
                <strong style={{ display: 'block', color: 'var(--accent-cyan)' }}>{modalData.time}</strong>
              </div>
            </div>

            <button 
              className="button-primary" 
              onClick={() => setShowModal(false)}
              style={{ width: '100%', justifyContent: 'center', background: 'var(--accent-emerald)' }}
            >
              ACKNOWLEDGE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Quick fix for missing Activity icon in this file
const Activity = ({ size }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
  </svg>
);

export default Hospitals;
