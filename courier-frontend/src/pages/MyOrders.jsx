import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courierAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Inbox, 
  Search, 
  Navigation, 
  Calendar, 
  MapPin, 
  ArrowRight,
  Filter,
  Copy,
  Check
} from 'lucide-react';

const FILTERS = [
  { id: 'ALL', label: 'All Orders' },
  { id: 'BOOKED', label: 'Pending Pickup' },
  { id: 'IN_TRANSIT', label: 'In Transit' },
  { id: 'DELIVERED', label: 'Delivered' }
];

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    courierAPI.getMy()
      .then(({ data }) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCopy = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = orders.filter(o => {
    const matchFilter = filter === 'ALL' ? true : o.status === filter;
    const matchSearch = search.trim() === '' ? true : (
      o.trackingId?.toLowerCase().includes(search.toLowerCase()) ||
      o.receiverName?.toLowerCase().includes(search.toLowerCase()) ||
      o.destination?.toLowerCase().includes(search.toLowerCase())
    );
    return matchFilter && matchSearch;
  });

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.35rem' }}>
              My Orders & Shipments
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Track and manage all your parcel bookings in one unified interface.
            </p>
          </div>

          <Link to="/book" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '12px', fontWeight: '700' }}>
            + Book New Courier
          </Link>
        </div>

        {/* SEARCH & FILTER CONTROLS */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          
          {/* Status Filter Pills */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {FILTERS.map(f => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  style={{
                    padding: '0.55rem 1.15rem',
                    borderRadius: '24px',
                    border: 'none',
                    background: active ? 'var(--navy)' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#64748B',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', width: '100%', maxWidth: '300px' }}>
            <Search size={16} style={{ color: '#94A3B8', marginRight: '0.5rem' }} />
            <input
              placeholder="Search by ID or recipient..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ border: 'none', outline: 'none', fontSize: '0.875rem', width: '100%', color: 'var(--navy)' }}
            />
          </div>
        </div>

        {/* ORDERS LIST */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 0' }}>
            <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-subtle)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <Inbox size={32} />
            </div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>No Shipments Found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              {search || filter !== 'ALL' ? 'No orders match your filter criteria.' : 'You haven’t booked any courier packages yet.'}
            </p>
            <Link to="/book" className="btn btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              Book Courier Now
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {[...filtered].reverse().map(o => (
              <div
                key={o.courierId}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  padding: '1.5rem 1.75rem',
                  border: '1px solid #E2E8F0',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                {/* Left block: Tracking & Route */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'var(--primary-subtle)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Package size={24} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: '800', fontSize: '1rem', color: 'var(--navy)' }}>
                        {o.trackingId}
                      </span>
                      <button
                        onClick={() => handleCopy(o.trackingId)}
                        title="Copy Tracking ID"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', alignItems: 'center', padding: '2px' }}
                      >
                        {copiedId === o.trackingId ? <Check size={14} style={{ color: '#16A34A' }} /> : <Copy size={14} />}
                      </button>
                    </div>

                    <div style={{ fontSize: '0.925rem', fontWeight: '600', color: 'var(--navy)', marginTop: '2px' }}>
                      To: {o.receiverName}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#64748B', marginTop: '3px' }}>
                      <MapPin size={13} /> {o.destination}
                    </div>

                    <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '4px' }}>
                      Booked: {formatDate(o.createdAt)}
                    </div>
                  </div>
                </div>

                {/* Right block: Spec + Fare + Status + Action */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--navy)' }}>
                      ₹{o.price}
                    </div>
                    <div style={{ fontSize: '0.775rem', color: '#64748B' }}>
                      {o.weight} kg • {o.parcelType}
                    </div>
                  </div>

                  <StatusBadge status={o.status} />

                  <Link
                    to={`/track?id=${o.trackingId}`}
                    className="btn btn-secondary btn-sm"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      padding: '0.55rem 1rem'
                    }}
                  >
                    Track Live <Navigation size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
