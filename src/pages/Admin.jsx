import React, { useState, useEffect } from 'react';
import { Database, Lock, ShieldAlert, History, Clock, MapPin } from 'lucide-react';

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    // Simple password check
    if (password === 'admin123') {
      setIsAuthenticated(true);
      setError('');
      fetchLogs();
    } else {
      setError('Invalid Admin Password.');
    }
  };

  const fetchLogs = () => {
    setLoading(true);
    fetch('http://localhost:3000/api/notifications')
      .then(res => res.json())
      .then(data => {
        setLogs(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch logs:', err);
        setLoading(false);
      });
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login-container fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="glass-panel" style={{ padding: '3rem', maxWidth: '400px', width: '100%', textAlign: 'center', borderTop: '2px solid var(--accent-emerald)' }}>
          <ShieldAlert size={48} color="var(--accent-emerald)" style={{ marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Admin Access</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Enter password to view secure database logs.</p>
          
          {error && <div className="login-error" style={{ marginBottom: '1rem' }}>{error}</div>}
          
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group" style={{ position: 'relative' }}>
              <Lock size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input 
                type="password" 
                placeholder="Admin Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ 
                  width: '100%', padding: '1rem 1rem 1rem 3rem', background: 'rgba(0,0,0,0.4)', 
                  border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white',
                  fontFamily: 'JetBrains Mono, monospace'
                }}
              />
            </div>
            <button type="submit" className="button-primary" style={{ justifyContent: 'center', padding: '1rem', background: 'var(--accent-emerald)' }}>
              VERIFY
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Database /> System Logs
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Real-time audit log of all EVPA override notifications.
          </p>
        </div>
        <button className="button-primary" onClick={fetchLogs} style={{ height: 'fit-content' }}>
          <History size={18} /> Refresh Logs
        </button>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading database records...
          </div>
        ) : logs.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No notifications have been logged yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', letterSpacing: '1px' }}>ID</th>
                  <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', letterSpacing: '1px' }}>HOSPITAL FACILITY</th>
                  <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', letterSpacing: '1px' }}>TIMESTAMP ALARMED</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '1rem 1.5rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--accent-cyan)' }}>
                      #{log.id}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <MapPin size={16} color="var(--accent-violet)" />
                      {log.hospital_name}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontFamily: 'JetBrains Mono, monospace', color: '#f8fafc' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={16} color="var(--text-secondary)" />
                        {log.timestamp}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
