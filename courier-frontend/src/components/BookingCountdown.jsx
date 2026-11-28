import { useState, useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';

/**
 * C15. Booking Countdown Timer Component
 * Displays server-based 5-minute acceptance window countdown
 * Uses acceptanceDeadline from server, not client-side timer
 */
export default function BookingCountdown({ acceptanceDeadline, status, onExpired }) {
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!acceptanceDeadline || status !== 'SEARCHING_FOR_AGENT') {
      return;
    }

    const updateCountdown = () => {
      const now = new Date();
      const deadline = new Date(acceptanceDeadline);
      const diff = deadline - now;

      if (diff <= 0) {
        setExpired(true);
        setTimeRemaining(null);
        if (onExpired) {
          onExpired();
        }
      } else {
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        setTimeRemaining({ minutes, seconds });
        setExpired(false);
      }
    };

    // Initial update
    updateCountdown();

    // Update every second
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [acceptanceDeadline, status, onExpired]);

  if (!acceptanceDeadline || status !== 'SEARCHING_FOR_AGENT') {
    return null;
  }

  if (expired) {
    return (
      <div style={{
        background: '#FEE2E2',
        border: '1px solid #FCA5A5',
        borderRadius: '12px',
        padding: '1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        color: '#B91C1C'
      }}>
        <AlertCircle size={20} />
        <div>
          <strong>Request Expired</strong>
          <p style={{ fontSize: '0.85rem', margin: '2px 0 0 0' }}>
            No agents available. Please retry your booking.
          </p>
        </div>
      </div>
    );
  }

  if (!timeRemaining) {
    return null;
  }

  const { minutes, seconds } = timeRemaining;
  const isWarning = minutes === 0; // Last minute
  const totalSeconds = minutes * 60 + seconds;
  const totalDuration = 5 * 60; // 5 minutes in seconds
  const progressPercent = ((totalDuration - totalSeconds) / totalDuration) * 100;

  return (
    <div style={{
      background: isWarning ? '#FEF3C7' : '#DBEAFE',
      border: `1px solid ${isWarning ? '#FCD34D' : '#93C5FD'}`,
      borderRadius: '12px',
      padding: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      color: isWarning ? '#B45309' : '#1E40AF'
    }}>
      <Clock size={20} style={{ animation: 'pulse 1s infinite' }} />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <strong>Finding Available Agents...</strong>
          <span style={{ fontSize: '1rem', fontWeight: '800', fontFamily: 'monospace' }}>
            {minutes}:{seconds.toString().padStart(2, '0')}
          </span>
        </div>
        
        {/* Progress Bar */}
        <div style={{
          width: '100%',
          height: '6px',
          background: isWarning ? '#FDE68A' : '#BFDBFE',
          borderRadius: '3px',
          overflow: 'hidden',
          marginBottom: '0.5rem'
        }}>
          <div style={{
            height: '100%',
            background: isWarning ? '#F59E0B' : '#3B82F6',
            width: `${progressPercent}%`,
            transition: 'width 0.3s ease'
          }} />
        </div>
        
        <p style={{ fontSize: '0.8rem', margin: '0', opacity: 0.9 }}>
          Waiting for agents to accept • 5 min acceptance window
          {isWarning && <span style={{ display: 'block', marginTop: '2px', fontWeight: '600' }}>⚠️ Hurry up! Accepting soon.</span>}
        </p>
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
