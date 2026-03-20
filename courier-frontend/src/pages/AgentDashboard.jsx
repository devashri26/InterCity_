import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { deliveryAPI } from '../api/services';
import { Link } from 'react-router-dom';

export default function AgentDashboard() {
  const [tab, setTab] = useState('available');
  const [available, setAvailable] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [otpModal, setOtpModal] = useState(null); // { trackingId, generatedOtp }
  const [otpInput, setOtpInput] = useState('');
  const [msg, setMsg] = useState('');

  const loadAvailable = async () => {
    try {
      const res = await deliveryAPI.getAvailable();
      setAvailable(res.data);
    } catch { setMsg('Failed to load available parcels'); }
  };

  const loadMyDeliveries = async () => {
    try {
      const res = await deliveryAPI.getMyDeliveries();
      setMyDeliveries(res.data);
    } catch { setMsg('Failed to load your deliveries'); }
  };

  useEffect(() => {
    loadAvailable();
    loadMyDeliveries();
  }, []);

  const handleAccept = async (trackingId) => {
    setLoading(true);
    try {
      await deliveryAPI.accept(trackingId);
      setMsg(`✅ Accepted parcel ${trackingId}`);
      loadAvailable();
      loadMyDeliveries();
      setTab('my');
    } catch (e) {
      setMsg(e.response?.data?.message || 'Failed to accept parcel');
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (trackingId, status, location) => {
    try {
      await deliveryAPI.updateStatus(trackingId, status, location);
      setMsg(`✅ Status updated to ${status}`);
      loadMyDeliveries();
    } catch { setMsg('Failed to update status'); }
  };

  const handleGenerateOtp = async (trackingId) => {
    try {
      const res = await deliveryAPI.generateOtp(trackingId);
      setOtpModal({ trackingId, generatedOtp: res.data.otp });
      setOtpInput('');
    } catch { setMsg('Failed to generate OTP'); }
  };

  const handleConfirmDelivery = async () => {
    try {
      await deliveryAPI.confirmDelivery(otpModal.trackingId, otpInput);
      setMsg(`✅ Parcel ${otpModal.trackingId} delivered successfully`);
      setOtpModal(null);
      loadMyDeliveries();
    } catch { setMsg('❌ Invalid OTP. Please try again.'); }
  };

  const nextStatus = (current) => {
    const flow = { PICKED_UP: 'IN_TRANSIT', IN_TRANSIT: 'OUT_FOR_DELIVERY' };
    return flow[current] || null;
  };

  return (
    <DashboardLayout>
      <div className="agent-dashboard">
        <h2 className="page-title">🚚 Agent Dashboard</h2>

        {msg && (
          <div className={`alert ${msg.startsWith('❌') ? 'alert-error' : 'alert-success'}`}
               onClick={() => setMsg('')}>
            {msg}
          </div>
        )}

        <div className="tab-bar">
          <button className={`tab-btn ${tab === 'available' ? 'active' : ''}`}
                  onClick={() => setTab('available')}>
            📦 Available Parcels ({available.length})
          </button>
          <button className={`tab-btn ${tab === 'my' ? 'active' : ''}`}
                  onClick={() => setTab('my')}>
            🚚 My Deliveries ({myDeliveries.length})
          </button>
        </div>

        {tab === 'available' && (
          <div className="parcel-list">
            {available.length === 0 ? (
              <div className="empty-state">No available parcels right now</div>
            ) : available.map(c => (
              <div key={c.trackingId} className="parcel-card">
                <div className="parcel-header">
                  <span className="tracking-id">{c.trackingId}</span>
                  <StatusBadge status={c.status} />
                </div>
                <div className="parcel-info">
                  <div><span>📍 Pickup:</span> {c.pickupAddress}</div>
                  <div><span>🏁 Destination:</span> {c.destination}</div>
                  <div><span>👤 Receiver:</span> {c.receiverName} ({c.receiverPhone})</div>
                  <div><span>📦 Type:</span> {c.parcelType} — {c.weight}kg</div>
                  <div><span>💰 Price:</span> ₹{c.price}</div>
                </div>
                <button className="btn btn-primary" disabled={loading}
                        onClick={() => handleAccept(c.trackingId)}>
                  ✅ Accept Parcel
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'my' && (
          <div className="parcel-list">
            {myDeliveries.length === 0 ? (
              <div className="empty-state">You have no assigned deliveries</div>
            ) : myDeliveries.map(c => (
              <div key={c.trackingId} className="parcel-card">
                <div className="parcel-header">
                  <span className="tracking-id">{c.trackingId}</span>
                  <StatusBadge status={c.status} />
                </div>
                <div className="parcel-info">
                  <div><span>📍 Pickup:</span> {c.pickupAddress}</div>
                  <div><span>🏁 Destination:</span> {c.destination}</div>
                  <div><span>👤 Receiver:</span> {c.receiverName} ({c.receiverPhone})</div>
                  <div><span>📦 Type:</span> {c.parcelType} — {c.weight}kg</div>
                </div>
                <div className="action-row">
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                    <Link
                      to={`/track?id=${c.trackingId}`}
                      className="btn btn-secondary"
                      style={{ textDecoration: 'none' }}
                    >
                      💬 Chat
                    </Link>
                    {c.receiverPhone && (
                      <a
                        className="btn btn-secondary"
                        style={{ textDecoration: 'none' }}
                        href={`tel:${c.receiverPhone.replace(/[^0-9+]/g, '')}`}
                      >
                        📞 Call Receiver ({c.receiverPhone})
                      </a>
                    )}
                  </div>

                  {nextStatus(c.status) && (
                    <button className="btn btn-secondary"
                            onClick={() => handleStatusUpdate(c.trackingId, nextStatus(c.status), c.destination)}>
                      ➡️ Mark as {nextStatus(c.status).replace('_', ' ')}
                    </button>
                  )}
                  {c.status === 'OUT_FOR_DELIVERY' && !c.otpVerified && (
                    <button className="btn btn-warning"
                            onClick={() => handleGenerateOtp(c.trackingId)}>
                      🔑 Generate OTP
                    </button>
                  )}
                  {c.status === 'DELIVERED' && (
                    <span className="delivered-badge">✅ Delivered</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* OTP Modal */}
        {otpModal && (
          <div className="modal-overlay" onClick={() => setOtpModal(null)}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              <h3>🔑 Delivery OTP</h3>
              <p>Share this OTP with the receiver:</p>
              <div className="otp-display">{otpModal.generatedOtp}</div>
              <p style={{ marginTop: '1rem' }}>Enter OTP confirmed by receiver:</p>
              <input
                className="otp-input"
                type="text"
                maxLength={4}
                placeholder="Enter 4-digit OTP"
                value={otpInput}
                onChange={e => setOtpInput(e.target.value)}
              />
              <div className="modal-actions">
                <button className="btn btn-primary" onClick={handleConfirmDelivery}>
                  Confirm Delivery
                </button>
                <button className="btn btn-ghost" onClick={() => setOtpModal(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
