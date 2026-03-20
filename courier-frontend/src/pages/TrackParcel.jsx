import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { courierAPI, trackingAPI } from '../api/services';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import LiveMap from '../components/LiveMap';
import AgentSimulator from '../components/AgentSimulator';
import ChatBox from '../components/ChatBox';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['BOOKED','PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY','DELIVERED'];
const STATUS_LABELS = { BOOKED:'Booked', PICKED_UP:'Picked Up', IN_TRANSIT:'In Transit', OUT_FOR_DELIVERY:'Out for Delivery', DELIVERED:'Delivered' };
const STATUS_ICONS = { BOOKED:'📦', PICKED_UP:'🚚', IN_TRANSIT:'🏭', OUT_FOR_DELIVERY:'🛵', DELIVERED:'✅' };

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
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get('id')) doTrack(searchParams.get('id'));
  }, []);

  const doTrack = async (id) => {
    const trackId = id || input.trim();
    if (!trackId) return;
    setLoading(true); setNotFound(false); setCourier(null); setHistory([]);
    try {
      const [c, h] = await Promise.all([courierAPI.getByTracking(trackId), trackingAPI.track(trackId)]);
      setCourier(c.data); setHistory(h.data);
    } catch (err) { void err; setNotFound(true); }
    finally { setLoading(false); }
  };

  const currentIdx = courier ? STATUSES.indexOf(courier.status) : -1;

  return (
    <>
      <Navbar />
      <div className="tracking-hero">
        <h1>📍 Track Your Parcel</h1>
        <p>Enter your tracking ID to get real-time delivery updates</p>
        <div className="tracking-search">
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="e.g. TRK1A2B3C4"
            onKeyDown={e => e.key === 'Enter' && doTrack()} />
          <button className="btn btn-primary" onClick={() => doTrack()}>Track</button>
        </div>
      </div>

      {loading && <div className="spinner" style={{ marginTop:'3rem' }} />}

      {notFound && (
        <div style={{ textAlign:'center', padding:'3rem', color:'var(--text-muted)' }}>
          <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>🔍</div>
          <p>No parcel found with that tracking ID. Please check and try again.</p>
        </div>
      )}

      {courier && (
        <div className="tracking-result">
          {/* LIVE MAP */}
          {['PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY'].includes(courier.status) && (
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0 }}>🗺️ Live Location</h3>
                <span style={{ background: 'rgba(252,92,101,0.2)', color: '#fc5c65', padding: '0.2rem 0.7rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700' }}>● LIVE</span>
              </div>
              <LiveMap trackingId={courier.trackingId} destination={courier.destination} />
              <AgentSimulator trackingId={courier.trackingId} />
            </div>
          )}

          {/* INFO CARD */}
          <div className="tracking-info-card">
            <div className="tracking-id-display">🔖 {courier.trackingId}</div>
            <div className="info-grid">
              {[['Receiver', courier.receiverName],['Destination', courier.destination],['Parcel Type', courier.parcelType],['Weight', `${courier.weight} kg`]].map(([l,v]) => (
                <div className="info-item" key={l}>
                  <div className="info-label">{l}</div>
                  <div className="info-value">{v}</div>
                </div>
              ))}
              <div className="info-item">
                <div className="info-label">Current Status</div>
                <div className="info-value"><StatusBadge status={courier.status} /></div>
              </div>
              <div className="info-item">
                <div className="info-label">Booked On</div>
                <div className="info-value">{formatDate(courier.createdAt)}</div>
              </div>
            </div>
          </div>

          {/* PROGRESS */}
          <div className="card" style={{ marginBottom:'1.5rem' }}>
            <h3 style={{ marginBottom:'1.5rem' }}>Delivery Progress</h3>
            <div style={{ display:'flex', justifyContent:'space-between', position:'relative' }}>
              {STATUSES.map((s, i) => {
                const done = i <= currentIdx;
                const active = i === currentIdx;
                return (
                  <div key={s} style={{ flex:1, textAlign:'center', position:'relative' }}>
                    {i < STATUSES.length - 1 && (
                      <div style={{ position:'absolute', top:'20px', left:'50%', width:'100%', height:'2px', background: done && i < currentIdx ? 'var(--primary)' : 'rgba(108,99,255,0.2)', zIndex:0 }} />
                    )}
                    <div style={{ width:'42px', height:'42px', borderRadius:'50%', background: done ? 'var(--primary)' : 'rgba(108,99,255,0.1)', border:`2px solid ${done ? 'var(--primary)' : 'rgba(108,99,255,0.2)'}`, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 0.5rem', fontSize:'1.1rem', position:'relative', zIndex:1 }}>
                      {done ? (active ? STATUS_ICONS[s] : '✓') : STATUS_ICONS[s]}
                    </div>
                    <div style={{ fontSize:'0.75rem', color: done ? 'var(--text)' : 'var(--text-muted)', fontWeight: active ? '700' : '400' }}>{STATUS_LABELS[s]}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TIMELINE */}
          <div className="card">
            <h3 style={{ marginBottom:'1.5rem' }}>Tracking History</h3>
            <div className="timeline">
              {history.map((h, i) => (
                <div key={h.id} className={`timeline-item ${i === history.length - 1 ? 'active' : 'completed'}`}>
                  <div className="timeline-dot">{STATUS_ICONS[h.status]}</div>
                  <div className="timeline-content">
                    <div className="tl-status">{STATUS_LABELS[h.status] || h.status}</div>
                    <div className="tl-location">📍 {h.location}</div>
                    <div className="tl-time">🕐 {formatDate(h.timestamp)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CONTACT + CHAT */}
          <div className="card" style={{ marginTop: '1.2rem', padding: '1rem' }}>
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'1rem', marginBottom:'0.6rem' }}>
              <h3 style={{ margin:0 }}>📞 Contact</h3>
            </div>

            <div style={{ display:'flex', gap:'0.6rem', flexWrap:'wrap', marginBottom:'0.6rem' }}>
              {/* Customer view: show Agent number */}
              {user?.role !== 'DELIVERY_AGENT' && courier?.assignedAgent?.phone && (
                <a
                  className="btn btn-secondary"
                  style={{ textDecoration: 'none' }}
                  href={`tel:${courier.assignedAgent.phone.replace(/[^0-9+]/g, '')}`}
                >
                  Call Agent ({courier.assignedAgent.phone})
                </a>
              )}

              {/* Agent view: show Customer number */}
              {user?.role === 'DELIVERY_AGENT' && courier?.receiverPhone && (
                <a
                  className="btn btn-secondary"
                  style={{ textDecoration: 'none' }}
                  href={`tel:${String(courier.receiverPhone).replace(/[^0-9+]/g, '')}`}
                >
                  Call Customer ({courier.receiverPhone})
                </a>
              )}

              {/* Fallback message if appropriate phone is missing */}
              {user?.role === 'DELIVERY_AGENT' && !courier?.receiverPhone && (
                <span style={{ color:'var(--text-muted)', fontSize:'0.85rem', alignSelf:'center' }}>
                  Customer phone not available yet
                </span>
              )}
              {user?.role !== 'DELIVERY_AGENT' && !courier?.assignedAgent?.phone && (
                <span style={{ color:'var(--text-muted)', fontSize:'0.85rem', alignSelf:'center' }}>
                  Agent will be available after acceptance
                </span>
              )}
            </div>

            {user && courier?.assignedAgent ? (
              <ChatBox trackingId={courier.trackingId} />
            ) : (
              <div style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>
                Login and wait for the agent to accept the parcel to start chatting.
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
