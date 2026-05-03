import React, { useState } from 'react';
import { ShieldAlert, LogIn, Lock, User } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username === 'mdupolice' && password === 'tngovt') {
      setError('');
      setIsAnimating(true);
      setTimeout(() => {
        onLogin();
      }, 800); // Wait for unlock animation
    } else {
      setError('Invalid username or password. Access Denied.');
      setIsAnimating(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-overlay"></div>
      
      <div className={`login-panel glass-panel fade-in ${isAnimating ? 'unlocked' : ''}`}>
        <div className="login-header">
          <div className="login-logo-ring">
            <ShieldAlert size={48} color={isAnimating ? "#10b981" : "#0ea5e9"} className={isAnimating ? "pulse-green" : "pulse-blue"} />
          </div>
          <h1 className="gradient-text">EVPS Command</h1>
          <p>Emergency Vehicle Preemption System</p>
        </div>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <User size={20} className="input-icon" />
            <input 
              type="text" 
              placeholder="Operator ID" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group">
            <Lock size={20} className="input-icon" />
            <input 
              type="password" 
              placeholder="Passcode" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className={`login-btn ${isAnimating ? 'success' : ''}`}>
            {isAnimating ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <ShieldAlert size={20} /> ACCESS GRANTED
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <LogIn size={20} /> INITIATE LINK
              </span>
            )}
          </button>
        </form>
        
        <div className="login-footer">
          <p>Secured by TN Govt Network Protocols</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
