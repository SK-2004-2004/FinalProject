import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertTriangle, ShieldCheck } from 'lucide-react';
import useSirenDetector from '../hooks/useSirenDetector';

const System = () => {
  const { 
    isDetecting, 
    sirenDetected, 
    error, 
    startDetection, 
    stopDetection,
    debugLevel
  } = useSirenDetector();

  const [activeLane, setActiveLane] = useState(0); 
  const [listeningLane, setListeningLane] = useState(null);
  const [normalCycleTime, setNormalCycleTime] = useState(60);
  const hasSpokenRef = useRef(false);

  // Normal traffic cycle - Pauses when siren is detected, resumes where it left off
  useEffect(() => {
    if (sirenDetected) return;
    
    const timer = setInterval(() => {
      setNormalCycleTime((prev) => {
        if (prev <= 1) {
          setActiveLane((prevLane) => (prevLane + 1) % 4);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sirenDetected]);

  // Handle siren detection speech
  useEffect(() => {
    if (sirenDetected && !hasSpokenRef.current) {
      hasSpokenRef.current = true;
      const msg = new SpeechSynthesisUtterance("Please wait, the emergency vehicle is crossing on that lane.");
      msg.rate = 0.9;
      msg.pitch = 1;
      window.speechSynthesis.speak(msg);
    } else if (!sirenDetected && hasSpokenRef.current) {
      hasSpokenRef.current = false;
      window.speechSynthesis.cancel();
    }
  }, [sirenDetected]);

  const handleListenClick = (laneIndex) => {
    if (isDetecting && listeningLane === laneIndex) {
      stopDetection();
      setListeningLane(null);
    } else {
      if (isDetecting) stopDetection(); 
      startDetection();
      setListeningLane(laneIndex);
    }
  };

  const getLightState = (laneIndex) => {
    if (sirenDetected) {
      return listeningLane === laneIndex ? 'green' : 'red';
    }
    // Return to exact original state when siren stops
    return activeLane === laneIndex ? 'green' : 'red';
  };

  const renderTrafficLight = (laneIndex, positionClass) => {
    const state = getLightState(laneIndex);
    const isListening = isDetecting && listeningLane === laneIndex;

    return (
      <div className={`tl-wrapper ${positionClass}`}>
        <div className="mini-traffic-light">
          <div className={`mini-light-bulb red ${state === 'red' ? 'active' : ''}`}></div>
          <div className={`mini-light-bulb green ${state === 'green' ? 'active' : ''}`}></div>
        </div>
        <button 
          className={`mic-btn ${isListening ? 'active' : ''}`}
          onClick={() => handleListenClick(laneIndex)}
          title={`Listen on lane ${laneIndex}`}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
      </div>
    );
  };

  const renderDigitalTimer = () => {
    let displayTime = normalCycleTime;
    let label = "NORMAL CYCLE";
    let color = "var(--accent-cyan)";
    let isPulsing = false;

    if (sirenDetected) {
      // Freezes exactly on the time the siren was detected
      displayTime = normalCycleTime;
      label = "PREEMPTION OVERRIDE";
      color = "#ff2a2a";
      isPulsing = true;
    }

    const formatTime = (seconds) => {
      return `00:${seconds.toString().padStart(2, '0')}`;
    };

    return (
      <div className={`digital-timer glass-panel ${isPulsing ? 'detecting-pulse' : ''}`} style={{
        padding: '1.5rem',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        border: `2px solid ${color}`,
        boxShadow: `0 0 20px ${color}40`,
        marginBottom: '2rem'
      }}>
        <div style={{ fontSize: '0.85rem', letterSpacing: '3px', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: '800' }}>
          {label}
        </div>
        <div style={{ 
          fontFamily: 'JetBrains Mono, monospace', 
          fontSize: '4.5rem', 
          fontWeight: '800', 
          lineHeight: '1',
          color: color,
          textShadow: `0 0 20px ${color}`
        }}>
          {formatTime(displayTime)}
        </div>
      </div>
    );
  };

  return (
    <div className="system-page fade-in">
      {sirenDetected && (
        <div className="alert-banner">
          EMERGENCY OVERRIDE ACTIVE - CLEAR INTERSECTION
        </div>
      )}

      <div style={{ textAlign: 'center', margin: '2rem 0' }}>
        <h1 className="gradient-text" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Automated Intersection</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Click a microphone icon to assign acoustic detection to a specific approach lane.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: 'rgba(220, 38, 38, 0.2)', color: '#fca5a5', padding: '1rem', borderRadius: '8px', textAlign: 'center', marginBottom: '2rem', border: '1px solid #ef4444' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '3rem', alignItems: 'flex-start' }}>
        
        {/* Realistic Intersection Graphic */}
        <div className="intersection-wrapper">
          <div className="crosswalk cw-north"></div>
          <div className="crosswalk cw-south"></div>
          <div className="crosswalk cw-east"></div>
          <div className="crosswalk cw-west"></div>
          
          <div className="intersection-center-box">
            {sirenDetected ? (
              <span className="status-text alert" style={{ margin: 0, fontSize: '1.2rem', color: '#ff2a2a' }}>PREEMPTED</span>
            ) : (
              <span className="status-text" style={{ color: 'var(--text-secondary)' }}>ACTIVE</span>
            )}
          </div>

          {renderTrafficLight(0, "tl-north")}
          {renderTrafficLight(1, "tl-east")}
          {renderTrafficLight(2, "tl-south")}
          {renderTrafficLight(3, "tl-west")}
        </div>
        
        {/* Control Panel & Timer */}
        <div style={{ width: '100%', maxWidth: '400px', alignSelf: 'center' }}>
          {renderDigitalTimer()}

          <div className="glass-panel" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
            
            {sirenDetected ? (
              <>
                <AlertTriangle size={56} color="#ff2a2a" className="detecting-pulse" />
                <h2 className="status-text" style={{ margin: '0', fontSize: '1.5rem', color: '#ff2a2a', textShadow: '0 0 15px rgba(255,42,42,0.5)' }}>SIREN DETECTED</h2>
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '1rem', lineHeight: '1.5' }}>
                  Emergency vehicle approaching. Intersection preempted. Please wait.
                </p>
              </>
            ) : (
              <>
                <ShieldCheck size={56} color={isDetecting ? "var(--accent-cyan)" : "var(--text-secondary)"} />
                <h2 className="status-text" style={{ margin: '0', fontSize: '1.4rem', color: isDetecting ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}>
                  {isDetecting ? "MONITORING..." : "SENSORS OFFLINE"}
                </h2>
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '1rem', lineHeight: '1.5' }}>
                  {isDetecting 
                    ? "Listening for Police, Ambulance, or Firetruck sirens on active lane..." 
                    : "Activate a lane's microphone to begin acoustic monitoring."}
                </p>
              </>
            )}
            
            {isDetecting && (
              <div style={{ width: '100%', marginTop: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontFamily: 'JetBrains Mono, monospace' }}>
                  <span>DB LEVEL</span>
                  <span>{Math.round((debugLevel / 255) * 100)}%</span>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: '4px', overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.8)' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${Math.min(100, (debugLevel / 255) * 100)}%`, 
                    backgroundColor: debugLevel > 220 ? '#ff2a2a' : 'var(--accent-cyan)',
                    boxShadow: `0 0 10px ${debugLevel > 220 ? '#ff2a2a' : 'var(--accent-cyan)'}`,
                    transition: 'width 0.1s ease-out, background-color 0.3s ease'
                  }}></div>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default System;
