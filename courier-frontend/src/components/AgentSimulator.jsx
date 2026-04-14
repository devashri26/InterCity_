import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { getWsUrl } from '../config/wsUrl';

// Simulates a delivery agent moving along a route — for demo/testing
// Admin can use this to simulate live tracking
export default function AgentSimulator({ trackingId }) {
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const stompRef = useRef(null);
  const intervalRef = useRef(null);

  // Simulated route: Pune → Mumbai (lat/lng waypoints)
  const route = [
    { lat: 18.5204, lng: 73.8567 },
    { lat: 18.6298, lng: 73.7997 },
    { lat: 18.7500, lng: 73.7200 },
    { lat: 18.9000, lng: 73.5500 },
    { lat: 19.0760, lng: 72.8777 },
  ];

  useEffect(() => {
    const client = new Client({
      brokerURL: undefined,
      webSocketFactory: () => {
        // eslint-disable-next-line no-undef
        return new SockJS(getWsUrl());
      },
      reconnectDelay: 3000,
    });
    client.activate();
    stompRef.current = client;
    return () => { client.deactivate(); clearInterval(intervalRef.current); };
  }, []);

  const startSimulation = () => {
    setRunning(true);
    let i = 0;
    intervalRef.current = setInterval(() => {
      if (!stompRef.current?.connected) return;
      const point = route[i % route.length];
      stompRef.current.publish({
        destination: '/app/location',
        body: JSON.stringify({
          trackingId,
          lat: point.lat + (Math.random() - 0.5) * 0.002,
          lng: point.lng + (Math.random() - 0.5) * 0.002,
          agentName: 'Rahul (Agent)',
          status: 'IN_TRANSIT',
        }),
      });
      setStep(i % route.length);
      i++;
      if (i >= route.length * 3) { clearInterval(intervalRef.current); setRunning(false); }
    }, 2000);
  };

  const stopSimulation = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
  };

  return (
    <div style={{
      background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)',
      borderRadius: '10px', padding: '1rem 1.5rem', marginTop: '1rem',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem',
    }}>
      <div>
        <div style={{ fontWeight: '700', marginBottom: '0.2rem' }}>🧪 Agent Simulator (Demo)</div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          {running ? `Moving... waypoint ${step + 1}/5 (Pune → Mumbai)` : 'Simulate live agent movement on the map'}
        </div>
      </div>
      <button
        className={`btn btn-sm ${running ? 'btn-danger' : 'btn-primary'}`}
        onClick={running ? stopSimulation : startSimulation}
      >
        {running ? '⏹ Stop' : '▶ Start Simulation'}
      </button>
    </div>
  );
}
