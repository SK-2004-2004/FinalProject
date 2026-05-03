import { useState, useEffect, useRef } from 'react';

// Math helpers for RNN
const tanh = (x) => Math.tanh(x);
const sigmoid = (x) => 1 / (1 + Math.exp(-x));

const useSirenDetector = () => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [sirenDetected, setSirenDetected] = useState(false);
  const [error, setError] = useState(null);
  const [debugLevel, setDebugLevel] = useState(0);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const isDetectingRef = useRef(false);

  // RNN Hidden State Memory
  const hiddenStateRef = useRef(0);

  const startDetection = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();

      // Set FFT size. 2048 gives us ~21Hz resolution at 44.1kHz sample rate
      analyserRef.current.fftSize = 2048;

      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      sourceRef.current.connect(analyserRef.current);

      setIsDetecting(true);
      isDetectingRef.current = true;
      setError(null);
      hiddenStateRef.current = 0; // Reset RNN state on start

      analyzeAudio();

    } catch (err) {
      console.error("Error accessing microphone:", err);
      setError("Microphone access denied or not available.");
      setIsDetecting(false);
      isDetectingRef.current = false;
    }
  };

  const stopDetection = () => {
    setIsDetecting(false);
    isDetectingRef.current = false;
    setSirenDetected(false);
    setDebugLevel(0);
    hiddenStateRef.current = 0; // Clear memory

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
  };

  const analyzeAudio = () => {
    if (!analyserRef.current || !isDetectingRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    // RNN Model Weights (Simplified Single-Node LSTM/RNN configuration)
    const W_hh = 0.90;   // Increased memory retention for smoother tracking
    const W_xh = 2.0;    // Increased weight of current input feature
    const b_h = -1.2;    // Much lower bias to completely reject background ambient noise
    
    const W_hy = 6.0;    // Weight to output layer
    const b_y = -3.0;    // Output layer bias (thresholding)

    let sirenActive = false;
    let framesSinceLastDetection = 4000; // Start higher than the hold threshold
    const FRAMES_TO_HOLD = 3600; // 60 seconds at 60 FPS - guarantees green signal stays for 60s

    const checkAudio = () => {
      if (!isDetectingRef.current) return;

      analyserRef.current.getByteFrequencyData(dataArray);

      // Emergency vehicle sirens vary by type:
      // Police (Wail/Yelp): ~500Hz - ~1500Hz
      // Ambulance (Hi-Lo): ~700Hz - ~1700Hz
      // Assuming 44100Hz sample rate, each bin is ~21.5 Hz
      const startBin = 28; // ~600 Hz (ignores lower frequency horns)
      const endBin = 95;   // ~2042 Hz

      let maxEnergy = 0;

      for (let i = startBin; i <= endBin; i++) {
        if (dataArray[i] > maxEnergy) {
          maxEnergy = dataArray[i];
        }
      }

      setDebugLevel(maxEnergy);

      // --- Recurrent Neural Network (RNN) Forward Pass ---
      
      // 1. Normalize input feature (x_t) between 0 and 1
      let x_t = maxEnergy / 255.0;
      
      // Noise Gate: Hard filter out general background noise and speech
      // A real siren will easily pierce 60-70% max energy on the mic
      if (x_t < 0.65) {
        x_t = 0.0;
      }

      // 2. Compute new hidden state (h_t)
      // h_t = tanh(W_hh * h_{t-1} + W_xh * x_t + b_h)
      const h_prev = hiddenStateRef.current;
      
      // We apply a slightly stronger decay if there's no sound
      const decay = x_t < 0.3 ? 0.75 : W_hh; 
      
      const h_t = tanh(decay * h_prev + W_xh * x_t + b_h);
      hiddenStateRef.current = h_t;

      // 3. Compute output probability (y_t)
      // y_t = sigmoid(W_hy * h_t + b_y)
      const y_t = sigmoid(W_hy * h_t + b_y);

      // 4. Thresholding the RNN output probability with Anti-Oscillation logic
      if (y_t > 0.85) {
        if (!sirenActive) {
          setSirenDetected(true);
          sirenActive = true;
        }
        framesSinceLastDetection = 0;
      } else {
        framesSinceLastDetection++;
        // Only turn off the signal if it has been consistently quiet for 2 seconds
        if (framesSinceLastDetection > FRAMES_TO_HOLD && sirenActive) {
          setSirenDetected(false);
          sirenActive = false;
        }
      }

      animationFrameRef.current = requestAnimationFrame(checkAudio);
    };

    checkAudio();
  };

  useEffect(() => {
    return () => {
      stopDetection();
    };
  }, []);

  return {
    isDetecting,
    sirenDetected,
    error,
    startDetection,
    stopDetection,
    debugLevel
  };
};

export default useSirenDetector;
