import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { deliveryAPI } from '../api/services';
import { Link } from 'react-router-dom';
import VoiceCall from '../components/VoiceCall';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { 
  Truck, 
  Package, 
  CheckCircle2, 
  MessageSquare, 
  Phone, 
  Key, 
  AlertCircle, 
  ArrowRight, 
  MapPin, 
  QrCode, 
  Camera, 
  X,
  Search,
  Check,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';

export default function AgentDashboard() {
  const [tab, setTab] = useState('available');
  const [available, setAvailable] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [otpModal, setOtpModal] = useState(null);
  const [failModal, setFailModal] = useState(null);
  const [failReason, setFailReason] = useState('Receiver Not Available');
  const [verifyMode, setVerifyMode] = useState('manual');
  const [otpInput, setOtpInput] = useState('');
  const [msg, setMsg] = useState(null);

  const loadAvailable = async () => {
    try {
      const res = await deliveryAPI.getAvailable();
      setAvailable(res.data);
    } catch (e) {
      const payload = e?.response?.data;
      const m = payload?.message || payload?.error || 'Failed to fetch available deliveries';
      setMsg({ type: 'error', text: m });
    }
  };

  const loadMyDeliveries = async () => {
    try {
      const res = await deliveryAPI.getMyDeliveries();
      setMyDeliveries(res.data);
    } catch (e) {
      const payload = e?.response?.data;
      const m = payload?.message || payload?.error || 'Failed to fetch your active deliveries';
      setMsg({ type: 'error', text: m });
    }
  };

  useEffect(() => {
    loadAvailable();
    loadMyDeliveries();
  }, []);

  const handleAccept = async (trackingId) => {
    setLoading(true);
    try {
      await deliveryAPI.accept(trackingId);
      setMsg({ type: 'success', text: `Successfully accepted dispatch ${trackingId}` });
      loadAvailable();
      loadMyDeliveries();
      setTab('my');
    } catch (e) {
      setMsg({ type: 'error', text: e.response?.data?.message || 'Failed to accept parcel' });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (trackingId, status, location) => {
    try {
      await deliveryAPI.updateStatus(trackingId, status, location);
      setMsg({ type: 'success', text: `Status updated to ${status.replace(/_/g, ' ')}` });
      loadMyDeliveries();
    } catch {
      setMsg({ type: 'error', text: 'Failed to update delivery status' });
    }
  };

  const handleEnterOtp = (trackingId) => {
    setOtpModal({ trackingId });
    setVerifyMode('manual');
    setOtpInput('');
  };

  // Camera QR Code Scanner Hook
  useEffect(() => {
    if (!otpModal || verifyMode !== 'qr') return;

    let scanner = null;
    const timer = setTimeout(() => {
      try {
        scanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: { width: 220, height: 220 } }, false);
        scanner.render(async (decodedText) => {
          try {
            let otpToUse = decodedText;
            try {
              const parsed = JSON.parse(decodedText);
              if (parsed.otp) otpToUse = parsed.otp;
            } catch {}
            
            if (scanner) {
              scanner.clear().catch(() => {});
            }
            await deliveryAPI.confirmDelivery(otpModal.trackingId, otpToUse);
            setMsg({ type: 'success', text: `QR Code Verified! Shipment ${otpModal.trackingId} completed.` });
            setOtpModal(null);
            loadMyDeliveries();
          } catch {
            setMsg({ type: 'error', text: 'QR verification failed: Invalid or expired OTP token.' });
          }
        }, () => {});
      } catch (err) {
        console.warn('QR scanner initialization:', err);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      if (scanner) {
        scanner.clear().catch(() => {});
      }
    };
  }, [otpModal, verifyMode]);

  const handleConfirmDelivery = async () => {
    try {
      await deliveryAPI.confirmDelivery(otpModal.trackingId, otpInput);
      setMsg({ type: 'success', text: `Shipment ${otpModal.trackingId} delivered successfully!` });
      setOtpModal(null);
      loadMyDeliveries();
    } catch {
      setMsg({ type: 'error', text: 'Invalid 4-digit OTP. Please request the customer to verify.' });
    }
  };

  const handleFailAttempt = async () => {
    if (!failModal) return;
    try {
      await deliveryAPI.failAttempt(failModal.trackingId, failReason, 'Customer Delivery Address');
      setMsg({ type: 'success', text: `Delivery attempt failure logged for ${failModal.trackingId}` });
      setFailModal(null);
      loadMyDeliveries();
    } catch {
      setMsg({ type: 'error', text: 'Failed to record unsuccessful delivery attempt' });
    }
  };

  const nextStatus = (current) => {
    const flow = { PICKED_UP: 'IN_TRANSIT', IN_TRANSIT: 'OUT_FOR_DELIVERY' };
    return flow[current] || null;
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.35rem' }}>
              Delivery Partner Portal
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Accept intra-city dispatches, verify handovers with OTP & QR, and navigate road routes.
            </p>
          </div>

          <Link to="/agent/post" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px' }}>
            <Package size={16} /> Post Courier for Network
          </Link>
        </div>

        {/* FEEDBACK BANNER */}
        {msg && (
          <div style={{ padding: '0.85rem 1.25rem', borderRadius: '12px', background: msg.type === 'success' ? '#DCFCE7' : '#FEE2E2', border: `1px solid ${msg.type === 'success' ? '#86EFAC' : '#FCA5A5'}`, color: msg.type === 'success' ? '#166534' : '#B91C1C', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {msg.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <span>{msg.text}</span>
            </div>
            <button onClick={() => setMsg(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* TAB CONTROLS */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}>
          <button
            onClick={() => setTab('available')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              border: 'none',
              background: tab === 'available' ? 'var(--navy)' : '#FFFFFF',
              color: tab === 'available' ? '#FFFFFF' : '#64748B',
              fontWeight: '700',
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: 'var(--shadow-sm)',
              transition: 'all 0.15s ease'
            }}
          >
            <Package size={18} /> Available for Pickup ({available.length})
          </button>

          <button
            onClick={() => setTab('my')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              border: 'none',
              background: tab === 'my' ? 'var(--navy)' : '#FFFFFF',
              color: tab === 'my' ? '#FFFFFF' : '#64748B',
              fontWeight: '700',
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: 'var(--shadow-sm)',
              transition: 'all 0.15s ease'
            }}
          >
            <Truck size={18} /> My Active Deliveries ({myDeliveries.length})
          </button>
        </div>

        {/* TAB 1: AVAILABLE PARCELS */}
        {tab === 'available' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {available.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-subtle)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                  <Package size={32} />
                </div>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>No Parcels in Queue</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  All orders in your zone have been dispatched. Check back in a few minutes!
                </p>
              </div>
            ) : (
              available.map(c => (
                <div
                  key={c.trackingId}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    padding: '1.75rem',
                    border: '1px solid #E2E8F0',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: '800', fontSize: '1.15rem', color: 'var(--navy)' }}>
                        {c.trackingId}
                      </span>
                      <StatusBadge status={c.status} />
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--primary)' }}>
                      ₹{c.price} <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '500' }}>Payout</span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Pickup Location</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--navy)', fontWeight: '600', marginTop: '3px' }}>{c.pickupAddress}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Delivery Destination</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--navy)', fontWeight: '600', marginTop: '3px' }}>{c.destination}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Recipient & Spec</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--navy)', fontWeight: '600', marginTop: '3px' }}>
                        {c.receiverName} ({c.receiverPhone || 'Phone upon accept'})
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748B' }}>{c.weight} kg • {c.parcelType}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #F1F5F9', paddingTop: '1rem' }}>
                    <button
                      onClick={() => handleAccept(c.trackingId)}
                      disabled={loading}
                      className="btn btn-primary"
                      style={{ padding: '0.65rem 1.5rem', borderRadius: '10px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                      <CheckCircle2 size={16} /> Accept & Start Route
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: MY ASSIGNED DELIVERIES */}
        {tab === 'my' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {myDeliveries.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#E0F2FE', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                  <Truck size={32} />
                </div>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>No Active Deliveries</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  You currently have no assigned parcels. Browse the Available tab to accept orders.
                </p>
                <button onClick={() => setTab('available')} className="btn btn-primary">
                  Browse Available Deliveries
                </button>
              </div>
            ) : (
              myDeliveries.map(c => (
                <div
                  key={c.trackingId}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    padding: '1.75rem',
                    border: '1px solid #E2E8F0',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: '800', fontSize: '1.15rem', color: 'var(--navy)' }}>
                        {c.trackingId}
                      </span>
                      <StatusBadge status={c.status} />
                    </div>

                    {/* Quick Comms Bar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <Link
                        to={`/track?id=${c.trackingId}`}
                        className="btn btn-secondary btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', borderRadius: '8px', textDecoration: 'none' }}
                      >
                        <MessageSquare size={14} /> Open Chat
                      </Link>
                      <VoiceCall trackingId={c.trackingId} label="Call Customer" disabled={false} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Pickup Location</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--navy)', fontWeight: '600', marginTop: '3px' }}>{c.pickupAddress}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Delivery Destination</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--navy)', fontWeight: '600', marginTop: '3px' }}>{c.destination}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Customer Contact</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--navy)', fontWeight: '700', marginTop: '3px' }}>
                        {c.receiverName} • {c.receiverPhone}
                      </div>
                    </div>
                  </div>

                  {/* ACTION CONTROLS */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid #F1F5F9', paddingTop: '1.25rem' }}>
                    <div>
                      {c.status === 'DELIVERED' && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#16A34A', fontWeight: '700', fontSize: '0.9rem' }}>
                          <CheckCircle2 size={18} /> Verified & Handed Over
                        </div>
                      )}
                      {c.status === 'FAILED_ATTEMPT' && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#DC2626', fontWeight: '700', fontSize: '0.9rem' }}>
                          <AlertTriangle size={18} /> Attempt Unsuccessful: {c.failureReason || 'Recipient unavailable'}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      {/* Progressive status mark button */}
                      {nextStatus(c.status) && (
                        <button
                          onClick={() => handleStatusUpdate(c.trackingId, nextStatus(c.status), c.destination)}
                          className="btn btn-secondary"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px' }}
                        >
                          Mark as {nextStatus(c.status).replace(/_/g, ' ')} <ArrowRight size={15} />
                        </button>
                      )}

                      {/* Verify Proof of Delivery (OTP / QR) */}
                      {(c.status === 'OUT_FOR_DELIVERY' || c.status === 'FAILED_ATTEMPT') && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleEnterOtp(c.trackingId)}
                            className="btn btn-primary"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px', fontWeight: '700' }}
                          >
                            <Key size={16} /> Verify OTP / Scan QR
                          </button>

                          {c.status === 'OUT_FOR_DELIVERY' && (
                            <button
                              onClick={() => setFailModal({ trackingId: c.trackingId })}
                              style={{ background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '0.65rem 1rem', borderRadius: '10px', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                            >
                              <AlertCircle size={15} /> Log Failed Attempt
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* VERIFICATION MODAL (OTP & QR SCANNER) */}
        {otpModal && (
          <div className="modal-overlay" onClick={() => setOtpModal(null)}>
            <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--navy)', margin: 0 }}>
                  Proof of Delivery Verification
                </h3>
                <button onClick={() => setOtpModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
                  <X size={18} />
                </button>
              </div>

              {/* Mode Switcher */}
              <div style={{ display: 'flex', background: '#F1F5F9', padding: '4px', borderRadius: '12px', marginBottom: '1.5rem' }}>
                <button
                  type="button"
                  onClick={() => setVerifyMode('manual')}
                  style={{
                    flex: 1,
                    padding: '0.6rem',
                    borderRadius: '10px',
                    border: 'none',
                    background: verifyMode === 'manual' ? '#FFFFFF' : 'transparent',
                    color: verifyMode === 'manual' ? 'var(--navy)' : '#64748B',
                    fontWeight: '700',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: verifyMode === 'manual' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none'
                  }}
                >
                  Enter 4-Digit OTP
                </button>

                <button
                  type="button"
                  onClick={() => setVerifyMode('qr')}
                  style={{
                    flex: 1,
                    padding: '0.6rem',
                    borderRadius: '10px',
                    border: 'none',
                    background: verifyMode === 'qr' ? 'var(--primary)' : 'transparent',
                    color: verifyMode === 'qr' ? '#FFFFFF' : '#64748B',
                    fontWeight: '700',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: verifyMode === 'qr' ? '0 2px 6px rgba(249,115,22,0.3)' : 'none'
                  }}
                >
                  Scan Recipient QR
                </button>
              </div>

              {verifyMode === 'manual' ? (
                <div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    Enter the secret 4-digit code shown on the recipient's phone for tracking ID <strong>{otpModal.trackingId}</strong>:
                  </p>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="• • • •"
                    value={otpInput}
                    onChange={e => setOtpInput(e.target.value)}
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      fontSize: '2rem',
                      letterSpacing: '0.5rem',
                      fontWeight: '800',
                      padding: '0.75rem',
                      borderRadius: '12px',
                      border: '2px solid var(--primary)',
                      background: 'var(--primary-subtle)',
                      color: 'var(--navy)',
                      outline: 'none',
                      fontFamily: 'monospace'
                    }}
                  />
                  <button
                    onClick={handleConfirmDelivery}
                    disabled={!otpInput.trim()}
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '0.85rem', borderRadius: '12px', fontWeight: '700', marginTop: '1.5rem' }}
                  >
                    Confirm & Complete Delivery
                  </button>
                </div>
              ) : (
                <div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '1rem' }}>
                    Point camera at recipient's tracking QR code to verify instantly:
                  </p>
                  <div id="qr-reader" style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid #CBD5E1' }} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* LOG FAILED ATTEMPT MODAL */}
        {failModal && (
          <div className="modal-overlay" onClick={() => setFailModal(null)}>
            <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '420px', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#DC2626', marginBottom: '0.75rem' }}>
                <AlertCircle size={22} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0 }}>Unsuccessful Delivery Attempt</h3>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Logging failure for <strong>{failModal.trackingId}</strong>. The customer will be notified to reschedule.
              </p>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.4rem' }}>
                  Reason for Failure
                </label>
                <select
                  className="form-control"
                  value={failReason}
                  onChange={e => setFailReason(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '10px' }}
                >
                  <option value="Receiver Not Available">Receiver Not Available / Phone Unreachable</option>
                  <option value="Premises / Office Closed">Premises / Gate Closed</option>
                  <option value="Incorrect Address Details">Incorrect / Incomplete Address</option>
                  <option value="Customer Requested Delivery Reschedule">Customer Requested Later Slot</option>
                  <option value="Security Refused Entry">Security / Guard Refused Entry</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={handleFailAttempt}
                  style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', background: '#DC2626', color: '#FFFFFF', border: 'none', fontWeight: '700', cursor: 'pointer' }}
                >
                  Log Failed Attempt
                </button>
                <button onClick={() => setFailModal(null)} className="btn btn-ghost">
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
