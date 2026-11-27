import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { courierAPI, trackingAPI, aiAPI } from '../api/services';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import LiveMap from '../components/LiveMap';
import AgentSimulator from '../components/AgentSimulator';
import ChatBox from '../components/ChatBox';
import VoiceCall from '../components/VoiceCall';
import { useAuth } from '../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Search, 
  MapPin, 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Phone, 
  MessageSquare, 
  AlertCircle, 
  Bot, 
  Send, 
  Navigation, 
  CloudSun, 
  QrCode, 
  Calendar, 
  User, 
  Copy, 
  Check, 
  Radio, 
  ShieldCheck,
  ChevronRight,
  ArrowRight
} from 'lucide-react';

const STATUSES = ['BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const STATUS_LABELS = { 
  BOOKED: 'Order Booked', 
  PICKED_UP: 'Parcel Picked Up', 
  IN_TRANSIT: 'In Transit', 
  OUT_FOR_DELIVERY: 'Out for Delivery', 
  DELIVERED: 'Delivered Successfully' 
};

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
  const [aiEta, setAiEta] = useState(null);
  const [aiMessages, setAiMessages] = useState([
    { role: 'assistant', text: 'Hi! I am the Intercity AI Assistant. Ask me anything about your parcel status, delivery time, or driver details!' }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiChatLoading, setAiChatLoading] = useState(false);
  const [chatTab, setChatTab] = useState('agent'); // 'agent' | 'ai'
  const [rescheduleModal, setRescheduleModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('Tomorrow 10:00 AM - 01:00 PM');
  const [altAddress, setAltAddress] = useState('');
  const [rescheduleSaving, setRescheduleSaving] = useState(false);
  const [copied, setCopied] = useState(false);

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
      if (c.data?.deliveryOtp) {
        setOtp(c.data.deliveryOtp);
      }
      try {
        const h = await trackingAPI.track(trackId);
        setHistory(h.data || []);
      } catch {
        setHistoryError(true);
      }
      try {
        const etaRes = await aiAPI.getEta(trackId);
        setAiEta(etaRes.data);
      } catch {
        // ETA is optional
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  // Poll for OTP and live status updates
  useEffect(() => {
    if (!courier?.trackingId || courier?.status === 'DELIVERED') return;
    const intervalId = window.setInterval(async () => {
      try {
        const c = await courierAPI.getByTracking(courier.trackingId);
        setCourier(c.data);
        if (c.data?.deliveryOtp) {
          setOtp(c.data.deliveryOtp);
        }
        const h = await trackingAPI.track(courier.trackingId);
        setHistory(h.data || []);
      } catch {
        // transient error
      }
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [courier?.trackingId, courier?.status]);

  const handleAiSend = async (e) => {
    e.preventDefault();
    if (!aiInput.trim() || aiChatLoading || !courier?.trackingId) return;
    const userMsg = aiInput.trim();
    setAiInput('');
    setAiMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setAiChatLoading(true);
    try {
      const res = await aiAPI.chat(courier.trackingId, userMsg);
      setAiMessages(prev => [...prev, { role: 'assistant', text: res.data.reply }]);
    } catch {
      setAiMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I had trouble processing your question. Please try again.' }]);
    } finally {
      setAiChatLoading(false);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    setRescheduleSaving(true);
    try {
      const res = await courierAPI.reschedule(courier.trackingId, selectedSlot, altAddress);
      setCourier(res.data);
      setRescheduleModal(false);
      const h = await trackingAPI.track(courier.trackingId);
      setHistory(h.data || []);
    } catch {
      alert('Failed to reschedule delivery.');
    } finally {
      setRescheduleSaving(false);
    }
  };

  const copyTracking = () => {
    if (!courier?.trackingId) return;
    navigator.clipboard.writeText(courier.trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentIdx = courier ? STATUSES.indexOf(courier.status) : -1;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-light)' }}>
      <Navbar />

      {/* TRACKING HERO SEARCH HEADER */}
      <div style={{ background: 'var(--navy)', color: '#FFFFFF', padding: '7rem 1.5rem 3.5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '800px', height: '300px', background: 'radial-gradient(circle, rgba(249,115,22,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        
        <div style={{ maxWidth: '720px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontSize: '0.825rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
            <Radio size={15} /> Real-Time GPS Tracking
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: '800', color: '#FFFFFF', marginBottom: '0.75rem' }}>
            Track Your Parcel Live
          </h1>
          <p style={{ color: '#94A3B8', fontSize: '1rem', marginBottom: '2rem' }}>
            Enter your tracking ID for turn-by-turn route telematics, live driver location, and Gemini AI arrival predictions.
          </p>

          {/* Search Box */}
          <div style={{ display: 'flex', background: '#FFFFFF', padding: '6px', borderRadius: '50px', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', maxWidth: '560px', margin: '0 auto', border: '2px solid rgba(255,255,255,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', paddingLeft: '1.25rem', color: '#94A3B8' }}>
              <Search size={20} />
            </div>
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="e.g. TRK1A2B3C4 or order number"
              onKeyDown={e => e.key === 'Enter' && doTrack()}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                padding: '0.85rem 1rem',
                fontSize: '1rem',
                color: 'var(--navy)',
                fontFamily: 'Inter, sans-serif'
              }}
            />
            <button 
              onClick={() => doTrack()}
              disabled={loading}
              className="btn btn-primary"
              style={{ borderRadius: '40px', padding: '0.75rem 1.75rem', fontWeight: '700', fontSize: '0.95rem' }}
            >
              {loading ? 'Searching...' : 'Track'}
            </button>
          </div>
        </div>
      </div>

      {/* MAIN TRACKING CONTENT */}
      <div style={{ flex: 1, maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>
        
        {loading && (
          <div style={{ textAlign: 'center', padding: '5rem 0' }}>
            <div className="spinner" style={{ width: 44, height: 44, margin: '0 auto' }} />
            <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', fontWeight: '500' }}>Fetching real-time shipment coordinates...</p>
          </div>
        )}

        {notFound && (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', maxWidth: '540px', margin: '0 auto', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <AlertCircle size={32} />
            </div>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>Shipment Not Found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', marginBottom: '1.5rem' }}>
              No active parcel matches ID "<strong>{input}</strong>". Please verify your tracking number and try again.
            </p>
            <button onClick={() => setInput('')} className="btn btn-secondary">Clear & Try Again</button>
          </div>
        )}

        {courier && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* ALERT BANNERS (FAILED ATTEMPT / RESCHEDULED) */}
            {courier.status === 'FAILED_ATTEMPT' && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '16px', padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <AlertCircle size={22} style={{ color: '#DC2626', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ color: '#991B1B', fontWeight: '700', fontSize: '1rem' }}>
                      Delivery Attempt Unsuccessful (Attempt {courier.deliveryAttempts || 1}/3)
                    </div>
                    <div style={{ color: '#B91C1C', fontSize: '0.88rem', marginTop: '3px' }}>
                      Reason: <strong>{courier.failureReason || 'Recipient not available'}</strong>. You can choose a new time slot or alternate address.
                    </div>
                  </div>
                </div>
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={() => setRescheduleModal(true)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.2rem', borderRadius: '8px' }}
                >
                  <Calendar size={16} /> Reschedule Delivery
                </button>
              </div>
            )}

            {courier.status === 'RESCHEDULED' && (
              <div style={{ background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: '16px', padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#166534' }}>
                <CheckCircle2 size={22} style={{ color: '#16A34A', flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>Delivery Rescheduled Successfully</div>
                  <div style={{ fontSize: '0.85rem', color: '#15803D' }}>
                    Next attempted window: <strong>{courier.rescheduledSlot || 'Next business morning'}</strong>.
                  </div>
                </div>
              </div>
            )}

            {/* TOP BAR: TRACKING ID + QUICK STATUS */}
            <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.5rem 2rem', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#F1F5F9', padding: '0.5rem 1rem', borderRadius: '12px' }}>
                  <Package size={18} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontFamily: 'monospace', fontWeight: '800', fontSize: '1.15rem', color: 'var(--navy)' }}>
                    {courier.trackingId}
                  </span>
                  <button 
                    onClick={copyTracking}
                    title="Copy Tracking ID"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', display: 'flex', alignItems: 'center', padding: '2px' }}
                  >
                    {copied ? <Check size={16} style={{ color: '#16A34A' }} /> : <Copy size={16} />}
                  </button>
                </div>

                {['PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY'].includes(courier.status) && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#FEE2E2', color: '#DC2626', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#DC2626', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
                    LIVE ON ROAD
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <StatusBadge status={courier.status} />
              </div>
            </div>

            {/* TWO-COLUMN WORKFLOW GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)', gap: '2rem', alignItems: 'start' }}>
              
              {/* LEFT COLUMN: PROGRESS STEPPER + MAP + DETAILS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                
                {/* 1. PROGRESS STEPPER */}
                <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.75rem' }}>
                    Shipment Journey
                  </h3>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                    {STATUSES.map((s, idx) => {
                      const done = idx <= currentIdx;
                      const active = idx === currentIdx;
                      return (
                        <div key={s} style={{ flex: 1, textAlign: 'center', position: 'relative' }}>
                          {idx < STATUSES.length - 1 && (
                            <div style={{
                              position: 'absolute',
                              top: '20px',
                              left: '50%',
                              width: '100%',
                              height: '3px',
                              background: idx < currentIdx ? 'var(--primary)' : '#E2E8F0',
                              zIndex: 0
                            }} />
                          )}
                          <div style={{
                            width: 42,
                            height: 42,
                            borderRadius: '50%',
                            background: done ? 'var(--primary)' : '#F8FAFC',
                            border: `3px solid ${done ? 'var(--primary)' : '#CBD5E1'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 0.6rem',
                            color: done ? '#FFFFFF' : '#94A3B8',
                            position: 'relative',
                            zIndex: 1,
                            transition: 'all 0.3s ease',
                            boxShadow: active ? '0 0 0 4px var(--primary-subtle)' : 'none'
                          }}>
                            {done ? <CheckCircle2 size={20} /> : <Clock size={18} />}
                          </div>
                          <div style={{ fontSize: '0.8rem', fontWeight: active ? '700' : '500', color: done ? 'var(--navy)' : '#94A3B8' }}>
                            {STATUS_LABELS[s]}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. INTERACTIVE LIVE LEAFLET MAP */}
                <div style={{ background: '#FFFFFF', borderRadius: '18px', overflow: 'hidden', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ padding: '1.25rem 1.75rem', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Navigation size={18} style={{ color: 'var(--primary)' }} />
                      <span style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--navy)' }}>Live Dispatch Map & Road Route</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Leaflet + OSRM Telematics</span>
                  </div>
                  
                  <div style={{ minHeight: '380px', position: 'relative' }}>
                    <LiveMap trackingId={courier.trackingId} destination={courier.destination} />
                  </div>

                  {user?.role === 'ADMIN' && (
                    <div style={{ padding: '1rem 1.5rem', background: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
                      <AgentSimulator trackingId={courier.trackingId} />
                    </div>
                  )}
                </div>

                {/* 3. PARCEL OVERVIEW & VERIFICATION OTP/QR CARD */}
                <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>
                    Shipment Details
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>Recipient</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--navy)', marginTop: '3px' }}>{courier.receiverName}</div>
                      <div style={{ fontSize: '0.825rem', color: '#64748B' }}>{courier.receiverPhone || 'Phone hidden for privacy'}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>Destination Address</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--navy)', marginTop: '3px' }}>{courier.destination}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>Package Spec</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--navy)', marginTop: '3px' }}>
                        {courier.weight} kg • {courier.parcelType}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748B', textTransform: 'uppercase' }}>Booked Timestamp</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--navy)', marginTop: '3px' }}>{formatDate(courier.createdAt)}</div>
                    </div>
                  </div>

                  {/* SECURE DELIVERY VERIFICATION (OTP & QR) */}
                  {otp ? (
                    <div style={{ marginTop: '2rem', background: 'var(--primary-subtle)', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(249,115,22,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          <ShieldCheck size={18} /> Tamper-Proof Delivery Verification
                        </div>
                        <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--navy)', letterSpacing: '0.35rem', margin: '0.5rem 0 0.25rem' }}>
                          {otp}
                        </div>
                        <div style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                          Share this secret 4-digit code with your agent or present the QR code upon handover.
                        </div>
                      </div>

                      <div style={{ background: '#FFFFFF', padding: '10px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.06)', textAlign: 'center' }}>
                        <QRCodeSVG
                          value={JSON.stringify({ trackingId: courier.trackingId, otp, type: 'INTERCITY_POD' })}
                          size={105}
                          level="M"
                        />
                        <div style={{ fontSize: '0.7rem', color: '#64748B', marginTop: '6px', fontWeight: '700' }}>
                          SCAN TO VERIFY
                        </div>
                      </div>
                    </div>
                  ) : courier?.status === 'OUT_FOR_DELIVERY' ? (
                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#F8FAFC', borderRadius: '12px', border: '1px dashed #CBD5E1', fontSize: '0.85rem', color: '#64748B', textAlign: 'center' }}>
                      Delivery verification OTP will unlock as the agent arrives at your doorstep.
                    </div>
                  ) : null}
                </div>

                {/* 4. TRACKING TIMELINE AUDIT TRAIL */}
                <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>
                    Activity Timeline
                  </h3>

                  {historyError ? (
                    <p style={{ color: '#EF4444', fontSize: '0.875rem' }}>Unable to load detailed checkpoint logs.</p>
                  ) : history.length === 0 ? (
                    <p style={{ color: '#64748B', fontSize: '0.875rem' }}>No checkpoint logs recorded yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: '2px solid #E2E8F0', paddingLeft: '1.5rem', marginLeft: '0.75rem' }}>
                      {history.map((h, idx) => (
                        <div key={h.id || idx} style={{ position: 'relative' }}>
                          <div style={{ position: 'absolute', left: '-1.95rem', top: '2px', width: 14, height: 14, borderRadius: '50%', background: idx === 0 ? 'var(--primary)' : '#94A3B8', border: '2px solid #FFFFFF' }} />
                          <div style={{ fontSize: '0.925rem', fontWeight: '700', color: 'var(--navy)' }}>
                            {STATUS_LABELS[h.status] || h.status}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748B', fontSize: '0.825rem', marginTop: '3px' }}>
                            <MapPin size={14} /> {h.location}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8', fontSize: '0.775rem', marginTop: '2px' }}>
                            <Clock size={13} /> {formatDate(h.timestamp)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* RIGHT COLUMN: AI INTELLIGENCE + COMMS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                
                {/* 1. GEMINI AI ETA PREDICTION CARD */}
                {aiEta && (
                  <div style={{ background: 'linear-gradient(135deg, #14243B 0%, #1E3A5F 100%)', color: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', boxShadow: 'var(--shadow-md)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: '-20%', right: '-20%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(249,115,22,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', zIndex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(249,115,22,0.2)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Bot size={16} />
                        </div>
                        <span style={{ fontWeight: '700', fontSize: '0.925rem', color: '#FFFFFF' }}>AI Arrival Intelligence</span>
                      </div>
                      <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.15)', color: '#CBD5E1', padding: '2px 8px', borderRadius: '12px', fontWeight: '600' }}>
                        Gemini Pro
                      </span>
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Predicted Arrival</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--primary)', marginTop: '2px' }}>
                        {aiEta.estimatedArrival || 'Analyzing route...'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#CBD5E1', marginTop: '2px' }}>
                        ~{aiEta.predictedMinutes || 45} mins dynamic transit window
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                      <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.65rem 0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#94A3B8' }}>
                          <Navigation size={12} /> Traffic Flow
                        </div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#FFFFFF', marginTop: '2px' }}>
                          {aiEta.trafficCondition || 'Moderate Traffic'}
                        </div>
                      </div>

                      <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.65rem 0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#94A3B8' }}>
                          <CloudSun size={12} /> Weather
                        </div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#FFFFFF', marginTop: '2px' }}>
                          {aiEta.weatherAdvisory || 'Clear Skies'}
                        </div>
                      </div>
                    </div>

                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.8rem', color: '#E2E8F0', fontStyle: 'italic', lineHeight: '1.5' }}>
                      💡 {aiEta.aiInsights || 'Optimal routing active via ring road bypass to avoid congestion.'}
                    </div>
                  </div>
                )}

                {/* 2. TABBED AGENT & AI CHATBOX */}
                <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                  
                  {/* Tab Selector */}
                  <div style={{ display: 'flex', background: '#F1F5F9', padding: '4px', borderRadius: '12px', marginBottom: '1.25rem' }}>
                    <button 
                      type="button"
                      onClick={() => setChatTab('agent')}
                      style={{
                        flex: 1,
                        padding: '0.6rem',
                        borderRadius: '10px',
                        border: 'none',
                        background: chatTab === 'agent' ? '#FFFFFF' : 'transparent',
                        color: chatTab === 'agent' ? 'var(--navy)' : '#64748B',
                        fontWeight: '700',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        boxShadow: chatTab === 'agent' ? '0 2px 6px rgba(0,0,0,0.05)' : 'none',
                        transition: 'all 0.2s'
                      }}
                    >
                      <Phone size={15} /> Partner Dispatch
                    </button>

                    <button 
                      type="button"
                      onClick={() => setChatTab('ai')}
                      style={{
                        flex: 1,
                        padding: '0.6rem',
                        borderRadius: '10px',
                        border: 'none',
                        background: chatTab === 'ai' ? 'var(--primary)' : 'transparent',
                        color: chatTab === 'ai' ? '#FFFFFF' : '#64748B',
                        fontWeight: '700',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        boxShadow: chatTab === 'ai' ? '0 2px 6px rgba(249,115,22,0.3)' : 'none',
                        transition: 'all 0.2s'
                      }}
                    >
                      <Bot size={15} /> AI Assistant
                    </button>
                  </div>

                  {/* AGENT DISPATCH VIEW */}
                  {chatTab === 'agent' ? (
                    <div>
                      <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                          Assigned Agent: <strong style={{ color: 'var(--navy)' }}>{courier.assignedAgent?.name || 'Searching fleet...'}</strong>
                        </div>
                        {user && courier.assignedAgent && (
                          <VoiceCall 
                            trackingId={courier.trackingId} 
                            label="Call Partner"
                            disabled={false}
                          />
                        )}
                      </div>

                      {user && courier.assignedAgent ? (
                        <ChatBox trackingId={courier.trackingId} />
                      ) : (
                        <div style={{ textAlign: 'center', padding: '2rem 1rem', background: '#F8FAFC', borderRadius: '12px', border: '1px dashed #CBD5E1' }}>
                          <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                            {courier.assignedAgent ? 'Please sign in to message your delivery partner directly.' : 'Direct driver chat unlocks as soon as an agent accepts your parcel.'}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* AI LOGISTICS CHATBOT */
                    <div>
                      <div style={{ height: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.75rem', background: '#F8FAFC', borderRadius: '12px', marginBottom: '1rem' }}>
                        {aiMessages.map((m, idx) => (
                          <div 
                            key={idx}
                            style={{
                              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                              maxWidth: '85%',
                              padding: '0.65rem 0.95rem',
                              borderRadius: m.role === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                              background: m.role === 'user' ? 'var(--primary)' : '#FFFFFF',
                              color: m.role === 'user' ? '#FFFFFF' : 'var(--navy)',
                              fontSize: '0.85rem',
                              border: m.role === 'user' ? 'none' : '1px solid #E2E8F0',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                              lineHeight: '1.45'
                            }}
                          >
                            {m.text}
                          </div>
                        ))}
                        {aiChatLoading && (
                          <div style={{ alignSelf: 'flex-start', fontSize: '0.75rem', color: '#64748B', fontStyle: 'italic', padding: '4px' }}>
                            Intercity AI is typing...
                          </div>
                        )}
                      </div>

                      <form onSubmit={handleAiSend} style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                          placeholder="e.g. When will my package arrive?"
                          value={aiInput}
                          onChange={e => setAiInput(e.target.value)}
                          disabled={aiChatLoading}
                          style={{
                            flex: 1,
                            padding: '0.65rem 0.95rem',
                            borderRadius: '10px',
                            border: '1px solid #CBD5E1',
                            fontSize: '0.85rem',
                            outline: 'none'
                          }}
                        />
                        <button
                          type="submit"
                          disabled={!aiInput.trim() || aiChatLoading}
                          className="btn btn-primary"
                          style={{ padding: '0.65rem 1rem', borderRadius: '10px' }}
                        >
                          <Send size={15} />
                        </button>
                      </form>
                    </div>
                  )}

                </div>

              </div>

            </div>

          </div>
        )}

      </div>

      {/* RESCHEDULE MODAL */}
      {rescheduleModal && (
        <div className="modal-overlay" onClick={() => setRescheduleModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>
              Reschedule Delivery Slot
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Select a preferred arrival window for parcel <strong>{courier?.trackingId}</strong>:
            </p>

            <form onSubmit={handleReschedule} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.4rem' }}>
                  Available Time Slots
                </label>
                <select 
                  className="form-control" 
                  value={selectedSlot} 
                  onChange={e => setSelectedSlot(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#FFFFFF' }}
                >
                  <option value="Tomorrow 09:00 AM - 12:00 PM">Tomorrow Morning (09:00 AM - 12:00 PM)</option>
                  <option value="Tomorrow 01:00 PM - 05:00 PM">Tomorrow Afternoon (01:00 PM - 05:00 PM)</option>
                  <option value="Tomorrow 06:00 PM - 09:00 PM">Tomorrow Evening (06:00 PM - 09:00 PM)</option>
                  <option value="Day After Tomorrow 10:00 AM - 02:00 PM">Day After Tomorrow (10:00 AM - 02:00 PM)</option>
                  <option value="This Weekend Saturday Delivery">This Weekend (Saturday Morning)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.4rem' }}>
                  Delivery Instructions / Neighbor Handover
                </label>
                <input 
                  placeholder="e.g. Leave with Flat 204 or guard desk"
                  value={altAddress}
                  onChange={e => setAltAddress(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#FFFFFF' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" disabled={rescheduleSaving} className="btn btn-primary" style={{ flex: 1 }}>
                  {rescheduleSaving ? 'Confirming...' : 'Save New Slot'}
                </button>
                <button type="button" onClick={() => setRescheduleModal(false)} className="btn btn-ghost">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
