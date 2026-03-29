import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { courierAPI, trackingAPI } from '../api/services';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import LiveMap from '../components/LiveMap';
import AgentSimulator from '../components/AgentSimulator';
import ChatBox from '../components/ChatBox';
import VoiceCall from '../components/VoiceCall';
import { useAuth } from '../context/AuthContext';
import { FaMapMarkerAlt, FaSearch, FaTruck, FaBox, FaCheckCircle, FaClock, FaPhone, FaComments, FaExclamationCircle } from 'react-icons/fa';

const STATUSES = ['BOOKED','PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY','DELIVERED'];
const STATUS_LABELS = { BOOKED:'Booked', PICKED_UP:'Picked Up', IN_TRANSIT:'In Transit', OUT_FOR_DELIVERY:'Out for Delivery', DELIVERED:'Delivered' };
const STATUS_ICONS = { BOOKED: <FaBox />, PICKED_UP: <FaTruck />, IN_TRANSIT: <FaTruck />, OUT_FOR_DELIVERY: <FaTruck />, DELIVERED: <FaCheckCircle /> };

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

export default function TrackParcel() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [input, setInput] = useState(searchParams.get('id') || '');
  const [courier, setCourier] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(null);

  useEffect(() => {
    if (searchParams.get('id')) doTrack(searchParams.get('id'));
  }, []);

  const doTrack = async (id) => {
    const trackId = id || input.trim();
    if (!trackId) return;
    setLoading(true);
    setNotFound(false);
    setCourier(null);
    setHistory([]);
    setHistoryError(false);
    setOtp(null);
    try {
      const c = await courierAPI.getByTracking(trackId);
      setCourier(c.data);

      try {
        const h = await trackingAPI.track(trackId);
        setHistory(h.data || []);
      } catch {
        setHistoryError(true);
        setHistory([]);
      }
    } catch (err) {
      void err;
      setNotFound(true);
    }
    finally { setLoading(false); }
  };

  // Fetch delivery OTP once the parcel is out for delivery.
  useEffect(() => {
    if (!courier || courier.status !== 'OUT_FOR_DELIVERY') return;

    let cancelled = false;
    let intervalId = null;

    const fetchOtp = async () => {
      try {
        const otpRes = await courierAPI.getOtp(courier.trackingId);
        if (cancelled) return;
        const nextOtp = otpRes?.data?.otp ?? null;
        setOtp(nextOtp);
        // Stop polling once we get the OTP.
        if (nextOtp && intervalId) window.clearInterval(intervalId);
      } catch {
        if (!cancelled) setOtp(null);
      }
    };

    // Immediate fetch + poll until OTP appears.
    fetchOtp();
    intervalId = window.setInterval(fetchOtp, 3000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [courier?.trackingId, courier?.status]);

  // Keep courier status fresh so OTP can appear once the agent switches to OUT_FOR_DELIVERY.
  useEffect(() => {
    if (!courier?.trackingId) return;
    if (courier.status === 'DELIVERED') return;

    const intervalId = window.setInterval(async () => {
      try {
        const res = await courierAPI.getByTracking(courier.trackingId);
        setCourier(res.data);
      } catch {
        // Ignore transient errors; UI will re-render on next successful tick.
      }
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [courier?.trackingId, courier?.status]);

  const currentIdx = courier ? STATUSES.indexOf(courier.status) : -1;

  return (
    <>
      <Navbar />
      <div className="tracking-hero">
        <h1><FaMapMarkerAlt /> Track Your Parcel</h1>
        <p>Enter your tracking ID to get real-time delivery updates</p>
        <div className="tracking-search">
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="e.g. TRK1A2B3C4"
            onKeyDown={e => e.key === 'Enter' && doTrack()} />
          <button className="btn btn-primary" onClick={() => doTrack()}><FaSearch /> Track</button>
        </div>
      </div>

      {loading && <div className="spinner" style={{ marginTop:'3rem' }} />}

      {notFound && (
        <div style={{ textAlign:'center', padding:'4rem 2rem', color:'var(--text-secondary)', maxWidth:'500px', margin:'0 auto' }}>
          <div style={{ fontSize:'5rem', marginBottom:'1.5rem', opacity:'0.5' }}><FaExclamationCircle /></div>
          <h3 style={{ fontSize:'1.5rem', marginBottom:'0.75rem', color:'var(--text-primary)', fontWeight:'600' }}>Parcel Not Found</h3>
          <p style={{ fontSize:'14px' }}>No parcel found with that tracking ID. Please check and try again.</p>
        </div>
      )}

      {courier && (
        <div className="tracking-result">
          {/* LIVE STATUS */}
          {['PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY'].includes(courier.status) && (
            <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '1rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem 1rem', background: '#FEE2E2', color: '#DC2626', borderRadius: 'var(--border-radius-pill)', fontSize: '14px', fontWeight: '600' }}>
                <span style={{ width: '8px', height: '8px', background: '#DC2626', borderRadius: '50%', animation: 'pulse 2s infinite' }}></span>
                LIVE
              </div>
            </div>
          )}

          {/* INFO CARD */}
          <div className="tracking-info-card">
            <div className="tracking-id-display"><FaBox /> {courier.trackingId}</div>
            <div className="info-grid">
              <div className="info-item">
                <div className="info-label">Receiver</div>
                <div className="info-value">{courier.receiverName}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Destination</div>
                <div className="info-value">{courier.destination}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Parcel Type</div>
                <div className="info-value">{courier.parcelType}</div>
              </div>
              <div className="info-item">
                <div className="info-label">Weight</div>
                <div className="info-value">{courier.weight} kg</div>
              </div>
              <div className="info-item">
                <div className="info-label">Current Status</div>
                <div className="info-value"><StatusBadge status={courier.status} /></div>
              </div>
              {otp && (
                <div className="info-item">
                  <div className="info-label">Delivery OTP</div>
                  <div className="info-value" style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)', letterSpacing: '0.2rem' }}>
                    {otp}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Share this OTP with the delivery agent to confirm delivery
                  </div>
                </div>
              )}
              {!otp && courier?.status === 'OUT_FOR_DELIVERY' && (
                <div className="info-item">
                  <div className="info-label">Delivery OTP</div>
                  <div className="info-value" style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    OTP is not available right now. Try again in a few seconds.
                  </div>
                </div>
              )}
              <div className="info-item">
                <div className="info-label">Booked On</div>
                <div className="info-value">{formatDate(courier.createdAt)}</div>
              </div>
            </div>
          </div>

          {/* PROGRESS & TIMELINE - Side by Side */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* PROGRESS */}
            <div className="card">
              <h3 style={{ marginBottom:'1.5rem', fontSize:'16px', fontWeight:'600', color:'var(--text-primary)' }}>Delivery Progress</h3>
              <div style={{ display:'flex', justifyContent:'space-between', position:'relative' }}>
                {STATUSES.map((s, i) => {
                  const done = i <= currentIdx;
                  const active = i === currentIdx;
                  return (
                    <div key={s} style={{ flex:1, textAlign:'center', position:'relative' }}>
                      {i < STATUSES.length - 1 && (
                        <div style={{ position:'absolute', top:'22px', left:'50%', width:'100%', height:'3px', background: done && i < currentIdx ? 'var(--primary)' : 'var(--border)', zIndex:0 }} />
                      )}
                      <div style={{ width:'46px', height:'46px', borderRadius:'50%', background: done ? 'var(--primary)' : 'var(--bg-secondary)', border:`3px solid ${done ? 'var(--primary)' : 'var(--border)'}`, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 0.75rem', fontSize:'1.25rem', position:'relative', zIndex:1, color: done ? 'var(--text-white)' : 'var(--text-muted)' }}>
                        {done ? (active ? STATUS_ICONS[s] : <FaCheckCircle />) : STATUS_ICONS[s]}
                      </div>
                      <div style={{ fontSize:'12px', color: done ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: active ? '600' : '500' }}>{STATUS_LABELS[s]}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* TIMELINE */}
            <div className="card">
              <h3 style={{ marginBottom:'1.5rem', fontSize:'16px', fontWeight:'600', color:'var(--text-primary)' }}>Tracking History</h3>
              <div className="timeline">
                {historyError ? (
                  <div style={{ color: 'var(--text-muted)', padding: '1rem 0' }}>
                    Failed to load tracking history. Please try again.
                  </div>
                ) : history.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', padding: '1rem 0' }}>
                    No tracking history yet for this parcel.
                  </div>
                ) : (
                  history.map((h, i) => (
                    <div key={h.id} className={`timeline-item ${i === history.length - 1 ? 'active' : 'completed'}`}>
                      <div className="timeline-dot">{STATUS_ICONS[h.status]}</div>
                      <div className="timeline-content">
                        <div className="tl-status">{STATUS_LABELS[h.status] || h.status}</div>
                        <div className="tl-location"><FaMapMarkerAlt /> {h.location}</div>
                        <div className="tl-time"><FaClock /> {formatDate(h.timestamp)}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* CONTACT + CHAT */}
          <div className="card" style={{ marginTop: '1.5rem', padding: '1.5rem' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1rem' }}>
              <h3 style={{ margin:0, fontSize:'16px', fontWeight:'600', color:'var(--text-primary)' }}><FaPhone /> Contact</h3>
            </div>

            <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', marginBottom:'1rem', alignItems:'center' }}>
              {user && courier?.assignedAgent && (
                <VoiceCall
                  trackingId={courier.trackingId}
                  label={user?.role === 'DELIVERY_AGENT' ? 'Call Customer' : 'Call Agent'}
                  disabled={false}
                />
              )}
              {!courier?.assignedAgent && (
                <span style={{ color:'var(--text-muted)', fontSize:'14px', padding: '0.5rem 1rem', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                  Agent will be available after acceptance
                </span>
              )}
            </div>

            {user && courier?.assignedAgent ? (
              <ChatBox trackingId={courier.trackingId} />
            ) : (
              <div style={{ color:'var(--text-muted)', fontSize:'14px', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                Login and wait for the agent to accept the parcel to start chatting.
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
