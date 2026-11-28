import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { courierAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Inbox, 
  ArrowRight, 
  MapPin, 
  IndianRupee,
  Calendar,
  Search,
  ExternalLink
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'DELIVERY_AGENT') {
      navigate('/agent', { replace: true });
      return;
    }
    const fetch = async () => {
      try {
        const { data } = user?.role === 'ADMIN' ? await courierAPI.getAll() : await courierAPI.getMy();
        setCouriers(data);
      } catch (_) {}
      finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  const stats = {
    total: couriers.length,
    active: couriers.filter(c => c.status !== 'DELIVERED').length,
    delivered: couriers.filter(c => c.status === 'DELIVERED').length,
    booked: couriers.filter(c => c.status === 'BOOKED').length,
  };

  const activeShipments = couriers.filter(c => c.status !== 'DELIVERED').slice(0, 3);

  return (
    <DashboardLayout>
      {/* WELCOME BANNER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.35rem' }}>
            Welcome back, {user?.name || 'Customer'}!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Here is what's happening with your dispatches across the Intercity network today.
          </p>
        </div>

        <Link 
          to="/book" 
          className="btn btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.85rem 1.5rem', borderRadius: '12px', fontWeight: '700' }}
        >
          <Plus size={18} /> Book New Courier
        </Link>
      </div>

      {/* METRICS STATS GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        {[
          { label: 'Total Shipments', val: stats.total, icon: <Package size={22} />, color: 'var(--primary)', bg: 'var(--primary-subtle)' },
          { label: 'Active In Transit', val: stats.active, icon: <Truck size={22} />, color: '#0284C7', bg: '#E0F2FE' },
          { label: 'Delivered Packages', val: stats.delivered, icon: <CheckCircle2 size={22} />, color: '#16A34A', bg: '#DCFCE7' },
          { label: 'Pending Pickup', val: stats.booked, icon: <Clock size={22} />, color: '#D97706', bg: '#FEF3C7' },
        ].map((item) => (
          <div 
            key={item.label}
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: '1.25rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ width: 52, height: 52, borderRadius: '14px', background: item.bg, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {item.icon}
            </div>
            <div>
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--navy)', lineHeight: '1.1' }}>
                {item.val}
              </div>
              <div style={{ fontSize: '0.825rem', color: '#64748B', fontWeight: '500', marginTop: '4px' }}>
                {item.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ACTIVE DELIVERIES HIGHLIGHT (IF ANY) */}
      {activeShipments.length > 0 && (
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--navy)' }}>
              Active Shipments in Transit
            </h3>
            <Link to="/orders" style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '600', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
              View All <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            {activeShipments.map(c => (
              <div key={c.courierId} style={{ background: '#FFFFFF', borderRadius: '16px', padding: '1.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: '700', color: 'var(--primary)', fontSize: '0.95rem' }}>
                      {c.trackingId}
                    </span>
                    <StatusBadge status={c.status} />
                  </div>
                  <div style={{ fontSize: '0.925rem', fontWeight: '700', color: 'var(--navy)' }}>
                    To: {c.receiverName}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#64748B', marginTop: '4px' }}>
                    <MapPin size={13} /> {c.destination}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F1F5F9', paddingTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)' }}>
                    ₹{(c.price - (c.discountAmount || 0)).toFixed(2)}
                  </span>
                  <Link 
                    to={`/track?id=${c.trackingId}`}
                    className="btn btn-secondary btn-sm"
                    style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', borderRadius: '8px' }}
                  >
                    Track Live <ExternalLink size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RECENT ORDERS TABLE */}
      <div style={{ background: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem 1.75rem', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--navy)' }}>
              Recent Courier Shipments
            </h3>
            <p style={{ fontSize: '0.825rem', color: '#64748B', marginTop: '2px' }}>
              Full logs of parcels booked through your account.
            </p>
          </div>

          <Link to="/orders" className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>
            View Full History →
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div className="spinner" style={{ width: 36, height: 36, margin: '0 auto' }} />
          </div>
        ) : couriers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-subtle)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <Inbox size={32} />
            </div>
            <h4 style={{ fontSize: '1.25rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>No Shipments Yet</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              You haven't booked any courier deliveries yet. Get started in under 2 minutes.
            </p>
            <Link to="/book" className="btn btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={16} /> Book Your First Courier
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Tracking ID</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Receiver</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Destination</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Weight</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Fare</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Status</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {[...couriers].reverse().slice(0, 8).map(c => (
                  <tr key={c.courierId} style={{ borderBottom: '1px solid #F1F5F9', transition: 'background 0.15s' }}>
                    <td style={{ padding: '1rem 1.5rem', fontFamily: 'monospace', fontWeight: '700', color: 'var(--primary)' }}>
                      {c.trackingId}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--navy)' }}>
                      {c.receiverName}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: '#64748B', maxWidth: '220px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.destination}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--navy)' }}>
                      {c.weight} kg
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: '700', color: 'var(--navy)' }}>
                      ₹{(c.price - (c.discountAmount || 0)).toFixed(2)}
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <StatusBadge status={c.status} />
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <Link 
                        to={`/track?id=${c.trackingId}`}
                        className="btn btn-secondary btn-sm"
                        style={{ textDecoration: 'none', borderRadius: '8px', fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
                      >
                        Track
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
