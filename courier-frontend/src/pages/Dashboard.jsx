import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { courierAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { FaBox, FaTruck, FaCheckCircle, FaClipboardList, FaPlus, FaInbox } from 'react-icons/fa';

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

  const icons = { BOOKED: <FaBox />, PICKED_UP: <FaTruck />, IN_TRANSIT: <FaTruck />, OUT_FOR_DELIVERY: <FaTruck />, DELIVERED: <FaCheckCircle /> };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Welcome back, {user?.name}!</h1>
        <p>Here's what's happening with your deliveries today.</p>
      </div>

      <div className="dashboard-stats">
        {[
          [<FaBox />, stats.total, 'Total Orders'],
          [<FaTruck />, stats.active, 'Active Deliveries'],
          [<FaCheckCircle />, stats.delivered, 'Delivered'],
          [<FaClipboardList />, stats.booked, 'Booked']
        ].map(([icon, val, label]) => (
          <div className="dash-stat" key={label}>
            <div className="stat-icon">{icon}</div>
            <div className="stat-info">
              <div className="value">{val}</div>
              <div className="label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>Recent Orders</h3>
          <Link to="/book" className="btn btn-primary btn-sm"><FaPlus /> New Booking</Link>
        </div>
        {loading ? <div className="spinner" /> : couriers.length === 0 ? (
          <div style={{ textAlign:'center', padding:'4rem 2rem', color:'var(--text-secondary)' }}>
            <div style={{ fontSize:'4rem', marginBottom:'1.5rem', opacity:'0.5' }}><FaInbox /></div>
            <p style={{ fontSize:'1.125rem', marginBottom:'1rem', color:'var(--text-primary)' }}>No orders yet</p>
            <p style={{ marginBottom:'2rem' }}>Start by booking your first courier delivery</p>
            <Link to="/book" className="btn btn-primary" style={{ textDecoration: 'none' }}><FaBox /> Book Your First Courier</Link>
          </div>
        ) : (
          <table>
            <thead><tr><th>Tracking ID</th><th>Receiver</th><th>Destination</th><th>Weight</th><th>Price</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {[...couriers].reverse().slice(0, 10).map(c => (
                <tr key={c.courierId}>
                  <td><code style={{ color:'var(--primary)' }}>{c.trackingId}</code></td>
                  <td>{c.receiverName}</td>
                  <td>{c.destination}</td>
                  <td>{c.weight} kg</td>
                  <td>₹{c.price}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td><Link to={`/track?id=${c.trackingId}`} className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>Track</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
