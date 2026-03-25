import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courierAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { FaUserShield, FaBox, FaTruck, FaCheckCircle, FaSearch, FaExclamationCircle, FaCheck } from 'react-icons/fa';

const STATUSES = ['BOOKED','PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY','DELIVERED'];

export default function Admin() {
  const [couriers, setCouriers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [modalStatus, setModalStatus] = useState('');
  const [location, setLocation] = useState('');
  const [alert, setAlert] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await courierAPI.getAll();
      setCouriers(data);
      setFiltered(data);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(couriers.filter(c =>
      c.trackingId.toLowerCase().includes(q) ||
      c.receiverName.toLowerCase().includes(q) ||
      c.destination.toLowerCase().includes(q)
    ));
  }, [search, couriers]);

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3500);
  };

  const openModal = (trackingId, status) => {
    setModal(trackingId);
    setModalStatus(status);
    setLocation('');
  };

  const submitUpdate = async () => {
    try {
      await courierAPI.updateStatus(modal, modalStatus, location || 'Unknown');
      setModal(null);
      showAlert(`Status updated to ${modalStatus} for ${modal}`);
      load();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Update failed', 'danger');
    }
  };

  const stats = {
    total: couriers.length,
    active: couriers.filter(c => c.status !== 'DELIVERED').length,
    delivered: couriers.filter(c => c.status === 'DELIVERED').length,
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1><FaUserShield /> Admin Panel</h1>
        <p>Manage all couriers and update delivery statuses</p>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.type === 'success' ? <FaCheck /> : <FaExclamationCircle />} {alert.msg}
        </div>
      )}

      {/* STATS */}
      <div className="dashboard-stats" style={{ marginBottom: '1.5rem' }}>
        {[
          [<FaBox />, stats.total, 'Total Orders'],
          [<FaTruck />, stats.active, 'Active'],
          [<FaCheckCircle />, stats.delivered, 'Delivered']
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

      {/* TABLE */}
      <div className="table-container">
        <div className="table-header">
          <h3>All Couriers</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FaSearch style={{ color: 'var(--text-muted)' }} />
            <input
              className="form-control"
              style={{ width: '220px' }}
              placeholder="Search by tracking ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? <div className="spinner" /> : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>No couriers found.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Tracking ID</th><th>Sender</th><th>Receiver</th>
                <th>Destination</th><th>Weight</th><th>Price</th>
                <th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.courierId}>
                  <td><code style={{ color: 'var(--primary)' }}>{c.trackingId}</code></td>
                  <td>{c.sender?.name || '-'}</td>
                  <td>{c.receiverName}</td>
                  <td>{c.destination}</td>
                  <td>{c.weight} kg</td>
                  <td>₹{c.price}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => openModal(c.trackingId, c.status)}>Update</button>
                    <Link to={`/track?id=${c.trackingId}`} className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>Track</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL */}
      {modal && (
        <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Update Delivery Status</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="form-group">
              <label>Tracking ID</label>
              <input className="form-control" value={modal} readOnly />
            </div>
            <div className="form-group">
              <label>New Status</label>
              <select className="form-control" value={modalStatus} onChange={e => setModalStatus(e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Current Location</label>
              <input className="form-control" placeholder="e.g. Mumbai Warehouse" value={location} onChange={e => setLocation(e.target.value)} />
            </div>
            <button className="btn btn-primary btn-block" onClick={submitUpdate}>Update Status</button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
