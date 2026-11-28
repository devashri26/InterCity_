import { useState } from 'react';
import { AlertCircle, X, Info } from 'lucide-react';

/**
 * C15. Cancellation Confirmation Dialog
 * Shows fee and refund amount before confirming cancellation
 */
export default function CancellationDialog({ 
  isOpen, 
  onClose, 
  onConfirm, 
  booking, 
  cancellationFee, 
  refundAmount, 
  loading 
}) {
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm(reason);
    setReason('');
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '1rem'
    }}>
      <div style={{
        background: '#FFFFFF',
        borderRadius: '20px',
        padding: '2rem',
        maxWidth: '500px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        position: 'relative'
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          disabled={loading}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#94A3B8'
          }}
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: '#FEE2E2',
            color: '#B91C1C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#14243B', margin: 0 }}>
              Cancel Booking?
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#64748B', margin: '4px 0 0 0' }}>
              Tracking: {booking?.trackingId}
            </p>
          </div>
        </div>

        {/* Fee & Refund Info */}
        <div style={{
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '1.25rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '600', marginBottom: '0.5rem' }}>
              Booking Amount
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#14243B' }}>
              ₹{booking?.price?.toFixed(2)}
            </div>
          </div>

          <div style={{
            borderTop: '1px solid #E2E8F0',
            paddingTop: '1rem',
            marginBottom: '1rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ color: '#64748B', fontSize: '0.9rem' }}>Cancellation Fee</span>
              <span style={{ fontWeight: '700', color: '#14243B' }}>
                -₹{cancellationFee?.toFixed(2)}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748B', fontSize: '0.9rem' }}>You will receive</span>
              <span style={{ fontWeight: '800', fontSize: '1.1rem', color: '#16A34A' }}>
                ₹{refundAmount?.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Info message */}
          <div style={{
            background: '#E0F2FE',
            border: '1px solid #BAE6FD',
            borderRadius: '8px',
            padding: '0.75rem',
            display: 'flex',
            gap: '0.5rem',
            fontSize: '0.8rem',
            color: '#0369A1'
          }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              {booking?.paymentStatus === 'PAID' ? (
                <span>Refund will appear in your account within 24-48 hours.</span>
              ) : (
                <span>No refund applies for Cash on Delivery bookings.</span>
              )}
            </div>
          </div>
        </div>

        {/* Cancellation Reason */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            fontSize: '0.85rem',
            fontWeight: '700',
            color: '#14243B',
            marginBottom: '0.5rem'
          }}>
            Reason for Cancellation (Optional)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Help us improve by telling us why you're cancelling..."
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              fontSize: '0.85rem',
              color: '#14243B',
              fontFamily: 'inherit',
              minHeight: '80px',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={onClose}
            disabled={loading}
            style={{
              flex: 1,
              padding: '0.85rem',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              background: '#FFFFFF',
              color: '#14243B',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '0.9rem',
              opacity: loading ? 0.5 : 1
            }}
          >
            Keep Booking
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            style={{
              flex: 1,
              padding: '0.85rem',
              borderRadius: '10px',
              border: 'none',
              background: '#B91C1C',
              color: '#FFFFFF',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'Cancelling...' : 'Cancel Booking'}
          </button>
        </div>
      </div>
    </div>
  );
}
