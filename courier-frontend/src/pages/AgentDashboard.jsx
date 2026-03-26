import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { deliveryAPI } from '../api/services';
import { Link } from 'react-router-dom';
import VoiceCall from '../components/VoiceCall';
import { FaTruck, FaBox, FaCheckCircle, FaComments, FaPhone, FaKey, FaExclamationCircle, FaArrowRight, FaMapMarkerAlt, FaRupeeSign } from 'react-icons/fa';

export default function AgentDashboard() {
  const [tab, setTab] = useState('available');
  const [available, setAvailable] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [otpModal, setOtpModal] = useState(null); // { trackingId }
  const [otpInput, setOtpInput] = useState('');
  const [msg, setMsg] = useState('');

  const loadAvailable = async () => {
    try {
      const res = await deliveryAPI.getAvailable();
      setAvailable(res.data);
    } catch (e) {
      const status = e?.response?.status;
      const payload = e?.response?.data;
      const msg = payload?.message || payload?.error || (typeof payload === 'string' ? payload : null);
      setMsg(`Failed to load available parcels (${status ?? 'ERR'}): ${msg ?? e?.message ?? 'Unknown error'}`);
    }
  };

  const loadMyDeliveries = async () => {
    try {
      const res = await deliveryAPI.getMyDeliveries();
      setMyDeliveries(res.data);
    } catch (e) {
      const status = e?.response?.status;
      const payload = e?.response?.data;
      const msg = payload?.message || payload?.error || (typeof payload === 'string' ? payload : null);
      setMsg(`Failed to load your deliveries (${status ?? 'ERR'}): ${msg ?? e?.message ?? 'Unknown error'}`);
    }
  };

  useEffect(() => {
    (async () => {
      await loadAvailable();
      await loadMyDeliveries();
    })();
  }, []);

  const handleAccept = async (trackingId) => {
    setLoading(true);
    try {
      await deliveryAPI.accept(trackingId);
      setMsg(<><FaCheckCircle /> Accepted parcel {trackingId}</>);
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
      setMsg(<><FaCheckCircle /> Status updated to {status}</>);
      loadMyDeliveries();
    } catch { setMsg('Failed to update status'); }
  };

  const handleEnterOtp = (trackingId) => {
    // Do NOT generate a new OTP here.
    // OTP should already be available for the customer (e.g., generated when OUT_FOR_DELIVERY happened).
    setOtpModal({ trackingId });
    setOtpInput('');
    setMsg('');
  };

  const handleConfirmDelivery = async () => {
    try {
      await deliveryAPI.confirmDelivery(otpModal.trackingId, otpInput);
      setMsg(<><FaCheckCircle /> Parcel {otpModal.trackingId} delivered successfully</>);
      setOtpModal(null);
      loadMyDeliveries();
    } catch { setMsg(<><FaExclamationCircle /> Invalid OTP. Please try again.</>); }
  };

  const nextStatus = (current) => {
    const flow = { PICKED_UP: 'IN_TRANSIT', IN_TRANSIT: 'OUT_FOR_DELIVERY' };
    return flow[current] || null;
  };

  return (
    <DashboardLayout>
      <div className="agent-dashboard">
        <div className="page-header">
          <h1><FaTruck /> Agent Dashboard</h1>
          <p>Manage your deliveries and track parcels in real-time</p>
        </div>

        {msg && (
          <div className={`alert ${msg.props?.children?.[1]?.includes('Invalid') ? 'alert-error' : 'alert-success'}`}
               onClick={() => setMsg('')}
               style={{ marginBottom: '1.5rem', cursor: 'pointer' }}>
            {msg}
          </div>
        )}

        <div className="tab-bar">
          <button className={`tab-btn ${tab === 'available' ? 'active' : ''}`}
                  onClick={() => setTab('available')}>
            <FaBox /> Available Parcels ({available.length})
          </button>
          <button className={`tab-btn ${tab === 'my' ? 'active' : ''}`}
                  onClick={() => setTab('my')}>
            <FaTruck /> My Deliveries ({myDeliveries.length})
          </button>
        </div>

        {tab === 'available' && (
          <div className="parcel-list">
            {available.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: '0.5' }}><FaBox /></div>
                <p style={{ fontSize: '1.125rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>No available parcels right now</p>
                <p style={{ color: 'var(--text-secondary)' }}>Check back soon for new delivery opportunities</p>
              </div>
            ) : available.map(c => (
              <div key={c.trackingId} className="parcel-card">
                <div className="parcel-header">
                  <span className="tracking-id">{c.trackingId}</span>
                  <StatusBadge status={c.status} />
                </div>
                <div className="parcel-info">
                  <div><span><FaMapMarkerAlt /> Pickup:</span> {c.pickupAddress}</div>
                  <div><span><FaMapMarkerAlt /> Destination:</span> {c.destination}</div>
                  <div><span><FaBox /> Receiver:</span> {c.receiverName} ({c.receiverPhone})</div>
                  <div><span><FaBox /> Type:</span> {c.parcelType} — {c.weight}kg</div>
                  <div><span><FaRupeeSign /> Price:</span> ₹{c.price}</div>
                </div>
                <button className="btn btn-primary" disabled={loading}
                        onClick={() => handleAccept(c.trackingId)}>
                  <FaCheckCircle /> Accept Parcel
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'my' && (
          <div className="parcel-list">
            {myDeliveries.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: '0.5' }}><FaTruck /></div>
                <p style={{ fontSize: '1.125rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>You have no assigned deliveries</p>
                <p style={{ color: 'var(--text-secondary)' }}>Accept parcels from the Available Parcels tab to get started</p>
              </div>
            ) : myDeliveries.map(c => (
              <div key={c.trackingId} className="parcel-card">
                <div className="parcel-header">
                  <span className="tracking-id">{c.trackingId}</span>
                  <StatusBadge status={c.status} />
                </div>
                <div className="parcel-info">
                  <div><span><FaMapMarkerAlt /> Pickup:</span> {c.pickupAddress}</div>
                  <div><span><FaMapMarkerAlt /> Destination:</span> {c.destination}</div>
                  <div><span><FaBox /> Receiver:</span> {c.receiverName} ({c.receiverPhone})</div>
                  <div><span><FaBox /> Type:</span> {c.parcelType} — {c.weight}kg</div>
                </div>
                <div className="action-row">
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                    <Link
                      to={`/track?id=${c.trackingId}`}
                      className="btn btn-secondary"
                      style={{ textDecoration: 'none' }}
                    >
                      <FaComments /> Chat
                    </Link>
                    <VoiceCall trackingId={c.trackingId} label="Call Customer" disabled={false} />
                  </div>

                  {nextStatus(c.status) && (
                    <button className="btn btn-secondary"
                            onClick={() => handleStatusUpdate(c.trackingId, nextStatus(c.status), c.destination)}>
                      <FaArrowRight /> Mark as {nextStatus(c.status).replace('_', ' ')}
                    </button>
                  )}
                  {c.status === 'OUT_FOR_DELIVERY' && !c.otpVerified && (
                    <button className="btn btn-warning" onClick={() => handleEnterOtp(c.trackingId)}>
                      <FaKey /> Enter OTP
                    </button>
                  )}
                  {c.status === 'DELIVERED' && (
                    <span className="delivered-badge"><FaCheckCircle /> Delivered</span>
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
              <h3><FaKey /> Confirm Delivery</h3>
              <p>Enter the 4-digit OTP shared by the customer.</p>
              <p style={{ marginTop: '1rem' }}>Enter OTP provided by customer:</p>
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
