import { CheckCircle2, AlertCircle, Clock, XCircle } from 'lucide-react';

/**
 * C15. Booking Status Notification Component
 * Shows different notifications based on booking status
 */
export default function BookingStatusNotification({ status, booking, onRetryClick }) {
  if (!status) return null;

  const getNotification = () => {
    switch (status) {
      case 'SEARCHING_FOR_AGENT':
        return {
          type: 'info',
          icon: Clock,
          title: 'Finding Available Agents',
          message: 'Your booking request is being shared with nearby delivery agents. Please wait...',
          color: '#DBEAFE',
          borderColor: '#93C5FD',
          textColor: '#1E40AF',
          showAction: false
        };

      case 'AGENT_ASSIGNED':
        return {
          type: 'success',
          icon: CheckCircle2,
          title: '✓ Agent Accepted',
          message: `${booking?.assignedAgent?.name || 'A delivery agent'} has accepted your booking and is on the way!`,
          color: '#DCFCE7',
          borderColor: '#86EFAC',
          textColor: '#166534',
          showAction: false
        };

      case 'REQUEST_EXPIRED':
        return {
          type: 'error',
          icon: XCircle,
          title: 'Request Expired',
          message: 'No delivery agents were available within 5 minutes. Your payment has been refunded.',
          color: '#FEE2E2',
          borderColor: '#FCA5A5',
          textColor: '#B91C1C',
          showAction: true,
          actionLabel: 'Retry Booking',
          onAction: onRetryClick
        };

      case 'CUSTOMER_CANCELLED':
        return {
          type: 'info',
          icon: AlertCircle,
          title: 'Booking Cancelled',
          message: `Cancellation confirmed. ${booking?.cancellationFee > 0 ? `₹${booking.cancellationFee.toFixed(2)} cancellation fee applied. ` : ''}Refund initiated.`,
          color: '#F3E8FF',
          borderColor: '#E9D5FF',
          textColor: '#6B21A8',
          showAction: false
        };

      default:
        return null;
    }
  };

  const notification = getNotification();
  if (!notification) return null;

  const Icon = notification.icon;

  return (
    <div style={{
      background: notification.color,
      border: `1px solid ${notification.borderColor}`,
      borderRadius: '12px',
      padding: '1rem',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '0.75rem',
      color: notification.textColor,
      marginBottom: '1.5rem'
    }}>
      <Icon size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
      <div style={{ flex: 1 }}>
        <strong style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.95rem' }}>
          {notification.title}
        </strong>
        <p style={{ fontSize: '0.85rem', margin: '0' }}>
          {notification.message}
        </p>
        {notification.showAction && (
          <button
            onClick={notification.onAction}
            style={{
              marginTop: '0.75rem',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              background: notification.textColor,
              color: '#FFFFFF',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'opacity 0.2s'
            }}
            onMouseOver={(e) => e.target.style.opacity = '0.9'}
            onMouseOut={(e) => e.target.style.opacity = '1'}
          >
            {notification.actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
