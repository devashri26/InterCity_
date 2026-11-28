import { MapPin, Clock, Package, Truck, Flag, CheckCircle2 } from 'lucide-react';

export default function ActivityTimeline({ booking }) {
  if (!booking) return null;

  const statusOrder = {
    BOOKED: { label: 'Order Booked', icon: Package, color: '#F97316', bgColor: '#FFEDD5' },
    PICKED_UP: { label: 'Parcel Picked Up', icon: CheckCircle2, color: '#16A34A', bgColor: '#DCFCE7' },
    IN_TRANSIT: { label: 'In Transit', icon: Truck, color: '#0284C7', bgColor: '#E0F2FE' },
    OUT_FOR_DELIVERY: { label: 'Out for Delivery', icon: Flag, color: '#DC2626', bgColor: '#FEE2E2' },
    DELIVERED: { label: 'Delivered', icon: CheckCircle2, color: '#059669', bgColor: '#D1FAE5' }
  };

  // Extract timestamps from booking
  const events = [];

  // Order Booked
  if (booking.bookedAt) {
    events.push({
      status: 'BOOKED',
      timestamp: booking.bookedAt,
      location: booking.pickupAddress || 'Nigdi, Pune'
    });
  }

  // Parcel Picked Up
  if (booking.status === 'PICKED_UP' || booking.pickedUpAt) {
    events.push({
      status: 'PICKED_UP',
      timestamp: booking.pickedUpAt || booking.updatedAt,
      location: booking.pickupAddress || 'Pickup Location'
    });
  }

  // In Transit
  if (booking.status === 'IN_TRANSIT' || booking.inTransitAt) {
    events.push({
      status: 'IN_TRANSIT',
      timestamp: booking.inTransitAt || booking.updatedAt,
      location: booking.destination || 'En Route'
    });
  }

  // Out for Delivery
  if (booking.status === 'OUT_FOR_DELIVERY' || booking.outForDeliveryAt) {
    events.push({
      status: 'OUT_FOR_DELIVERY',
      timestamp: booking.outForDeliveryAt || booking.updatedAt,
      location: booking.destination || 'Delivery Location'
    });
  }

  // Delivered
  if (booking.status === 'DELIVERED' || booking.deliveredAt) {
    events.push({
      status: 'DELIVERED',
      timestamp: booking.deliveredAt || booking.updatedAt,
      location: booking.destination || 'Delivered'
    });
  }

  // Show current status even if no timestamp yet
  if (!events.find(e => e.status === booking.status) && booking.status) {
    const currentEventConfig = statusOrder[booking.status];
    if (currentEventConfig) {
      events.push({
        status: booking.status,
        timestamp: booking.updatedAt || new Date().toISOString(),
        location: booking.destination || booking.pickupAddress || 'Current Location'
      });
    }
  }

  // Sort events by timestamp
  events.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  // If no events, return empty
  if (events.length === 0) return null;

  const formatTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short'
    });
  };

  return (
    <div style={{ padding: '1rem', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.9rem' }}>
        <Clock size={16} style={{ color: 'var(--navy)' }} />
        <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)', margin: 0 }}>
          Delivery Journey
        </h4>
      </div>

      <div style={{ position: 'relative', fontSize: '0.75rem' }}>
        {events.map((event, idx) => {
          const config = statusOrder[event.status];
          const Icon = config?.icon || Package;
          const isLast = idx === events.length - 1;
          const isActive = booking.status === event.status;

          return (
            <div key={idx} style={{ display: 'flex', gap: '0.75rem', marginBottom: isLast ? 0 : '1rem', position: 'relative' }}>
              {/* Timeline line (connector) */}
              {!isLast && (
                <div
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '32px',
                    width: '2px',
                    height: 'calc(100% + 1rem)',
                    background: isActive ? config.color : '#CBD5E1'
                  }}
                />
              )}

              {/* Event dot */}
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  minWidth: '32px',
                  borderRadius: '50%',
                  background: config?.bgColor || '#FFFFFF',
                  border: `2px solid ${config?.color || '#94A3B8'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  position: 'relative',
                  zIndex: 1
                }}
              >
                <Icon size={16} style={{ color: config?.color || '#94A3B8' }} />
              </div>

              {/* Event details */}
              <div style={{ flex: 1, paddingTop: '0.2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.1rem' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: isActive ? '700' : '600',
                      color: isActive ? config?.color : 'var(--navy)',
                      display: isActive ? 'inline-block' : 'inline'
                    }}
                  >
                    {config?.label || event.status.replace(/_/g, ' ')}
                  </span>
                  {isActive && (
                    <span style={{ fontSize: '0.65rem', background: config?.color, color: '#FFFFFF', padding: '1px 4px', borderRadius: '3px', fontWeight: '600' }}>
                      Now
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.7rem', color: '#64748B', lineHeight: '1.2' }}>
                  <Clock size={12} />
                  <span>
                    {formatDate(event.timestamp)} {formatTime(event.timestamp)}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.7rem', color: '#64748B', lineHeight: '1.2' }}>
                  <MapPin size={12} />
                  <span>{event.location}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
