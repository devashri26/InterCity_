import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courierAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';

const ICONS = { BOOKED:'📦', PICKED_UP:'🚚', IN_TRANSIT:'🏭', OUT_FOR_DELIVERY:'🛵', DELIVERED:'✅' };
const FILTERS = ['ALL','BOOKED','IN_TRANSIT','DELIVERED'];

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    courierAPI.getMy().then(({ data }) => setOrders(data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL' ? orders : orders.filter(o => o.status === filter);

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>📋 My Orders</h1>
        <p>All your courier bookings in one place</p>
      </div>

      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        {FILTERS.map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(f)}>
            {f.replace(/_/g,' ')}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner" /> : filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'4rem', color:'var(--text-muted)' }}>
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>📭</div>
          <p>No orders found. <Link to="/book" style={{ color:'var(--primary)' }}>Book a courier!</Link></p>
        </div>
      ) : (
        <div style={{ display:'grid', gap:'1rem' }}>
          {filtered.map(o => (
            <div key={o.courierId} className="card" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
                <div style={{ fontSize:'2rem' }}>{ICONS[o.status]}</div>
                <div>
                  <div style={{ fontWeight:'700', color:'var(--primary)', fontSize:'1rem' }}>{o.trackingId}</div>
                  <div style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>To: {o.receiverName} · {o.destination}</div>
                  <div style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>{formatDate(o.createdAt)}</div>
                </div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' }}>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:'700', color:'var(--white)' }}>₹{o.price}</div>
                  <div style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>{o.weight} kg · {o.parcelType}</div>
                </div>
                <StatusBadge status={o.status} />
                <Link to={`/track?id=${o.trackingId}`} className="btn btn-secondary btn-sm">Track</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
