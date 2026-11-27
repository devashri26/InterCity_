import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { 
  ArrowRight, 
  Search, 
  MapPin, 
  Package, 
  Truck, 
  ShieldCheck, 
  Clock, 
  Sparkles, 
  QrCode, 
  ChevronRight, 
  Zap, 
  CheckCircle2, 
  Star, 
  HelpCircle,
  Building2,
  PhoneCall
} from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'track'
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [trackingInput, setTrackingInput] = useState('');
  const navigate = useNavigate();

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (trackingInput.trim()) {
      navigate(`/track?id=${encodeURIComponent(trackingInput.trim())}`);
    }
  };

  const handleBookSubmit = (e) => {
    e.preventDefault();
    navigate('/book', { state: { pickup, destination } });
  };

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* ── HERO SECTION (SWIFT INSPIRED) ─────────────────────────────────── */}
      <section style={{ padding: '2rem 1.5rem 5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '3.5rem', alignItems: 'center' }}>
          
          {/* Left Column: Headlines & Search */}
          <div style={{ zIndex: 2 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', background: '#FFF1E7', border: '1px solid #FED7AA', borderRadius: 'var(--radius-pill)', color: '#EA580C', fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
              <Sparkles size={14} />
              <span>Delivering a brighter tomorrow</span>
            </div>

            <h1 style={{ fontSize: 'clamp(3rem, 6vw, 4.75rem)', fontWeight: '800', lineHeight: '1.05', color: 'var(--navy)', letterSpacing: '-0.035em', marginBottom: '1.5rem' }}>
              Send <br />
              Anything. <br />
              <span style={{ color: 'var(--primary)' }}>Anywhere.</span>
            </h1>

            <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', maxWidth: '480px', lineHeight: '1.65', marginBottom: '2.5rem' }}>
              Fast, reliable, and affordable on-demand courier solutions for individuals and businesses. From your doorstep to anywhere in the country.
            </p>

            {/* Pill Search Widget */}
            <div style={{ background: '#FFFFFF', borderRadius: 'var(--radius-pill)', padding: '0.4rem 0.5rem 0.4rem 1.25rem', boxShadow: '0 12px 32px -4px rgba(15, 23, 42, 0.12)', border: '1.5px solid var(--border)', maxWidth: '540px' }}>
              <div style={{ display: 'flex', gap: '1rem', paddingBottom: '0.25rem', marginBottom: '0.25rem', borderBottom: '1px solid #F1F5F9', fontSize: '0.75rem', fontWeight: '700' }}>
                <button 
                  onClick={() => setActiveTab('book')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: activeTab === 'book' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'book' ? '2px solid var(--primary)' : 'none', paddingBottom: '2px' }}
                >
                  Ship a Package
                </button>
                <button 
                  onClick={() => setActiveTab('track')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: activeTab === 'track' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'track' ? '2px solid var(--primary)' : 'none', paddingBottom: '2px' }}
                >
                  Track Shipment
                </button>
              </div>

              {activeTab === 'book' ? (
                <form onSubmit={handleBookSubmit} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                    <MapPin size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                    <input 
                      type="text" 
                      placeholder="Pickup location" 
                      value={pickup} 
                      onChange={e => setPickup(e.target.value)}
                      style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.88rem', color: 'var(--navy)', background: 'transparent' }}
                    />
                  </div>
                  <div style={{ width: '1px', height: '24px', background: '#E2E8F0' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                    <Package size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    <input 
                      type="text" 
                      placeholder="Delivery destination" 
                      value={destination} 
                      onChange={e => setDestination(e.target.value)}
                      style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.88rem', color: 'var(--navy)', background: 'transparent' }}
                    />
                  </div>
                  <button type="submit" style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--primary)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, boxShadow: '0 4px 14px rgba(249, 115, 22, 0.4)' }}>
                    <ArrowRight size={18} />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleTrackSubmit} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                    <Search size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                    <input 
                      type="text" 
                      placeholder="Enter Tracking ID (e.g. TRK49A21B)" 
                      value={trackingInput} 
                      onChange={e => setTrackingInput(e.target.value)}
                      style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.88rem', color: 'var(--navy)', background: 'transparent' }}
                    />
                  </div>
                  <button type="submit" style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--navy)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                    <ArrowRight size={18} />
                  </button>
                </form>
              )}
            </div>

            {/* Quick Metrics */}
            <div style={{ display: 'flex', gap: '2.5rem', marginTop: '2.5rem', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--navy)', fontFamily: 'Plus Jakarta Sans' }}>120K+</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Successful Parcels</div>
              </div>
              <div style={{ width: '1px', height: '36px', background: 'var(--border)' }} />
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--navy)', fontFamily: 'Plus Jakarta Sans' }}>99.4%</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>On-Time Rate</div>
              </div>
              <div style={{ width: '1px', height: '36px', background: 'var(--border)' }} />
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)', fontFamily: 'Plus Jakarta Sans' }}>45 Mins</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Avg City Delivery</div>
              </div>
            </div>
          </div>

          {/* Right Column: 3D Logistics Station Visual (Inspired by Swift) */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: '520px', background: 'linear-gradient(145deg, #FFFFFF, #FFF7ED)', borderRadius: 'var(--radius-xl)', padding: '2rem', border: '1px solid rgba(249, 115, 22, 0.15)', boxShadow: '0 25px 60px -15px rgba(20, 36, 59, 0.12)', position: 'relative' }}>
              
              {/* Floating Pill Badges */}
              <div className="animate-float" style={{ position: 'absolute', top: '-15px', right: '20px', background: '#FFFFFF', padding: '0.5rem 1rem', borderRadius: 'var(--radius-pill)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem', fontWeight: '700', color: 'var(--navy)', border: '1px solid #E2E8F0' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
                <span>Live GPS & AI Active</span>
              </div>

              {/* Station Illustration Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px dashed #FED7AA', paddingBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Truck size={20} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--navy)' }}>Automated Hub 01</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sorting & Express Dispatch</div>
                  </div>
                </div>
                <div style={{ background: '#FFF1E7', color: 'var(--primary)', padding: '0.25rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                  Fast Dispatch
                </div>
              </div>

              {/* Conveyor Belt & Automated Dock Graphic */}
              <div style={{ background: '#0F172A', borderRadius: '16px', padding: '1.5rem', color: '#FFFFFF', position: 'relative', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Live Conveyor Flow</span>
                  <span style={{ fontSize: '0.75rem', color: '#38BDF8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Zap size={13} /> OSRM Road Optimizing
                  </span>
                </div>

                {/* Animated Parcel Nodes */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', margin: '1rem 0' }}>
                  <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.75rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: '1.5rem' }}>📦</div>
                    <div style={{ fontSize: '0.72rem', color: '#CBD5E1', marginTop: '4px' }}>TRK-8921</div>
                    <div style={{ fontSize: '0.65rem', color: '#10B981', fontWeight: 'bold' }}>Scanned</div>
                  </div>
                  <div style={{ background: 'rgba(249,115,22,0.15)', borderRadius: '10px', padding: '0.75rem', textAlign: 'center', border: '1px solid var(--primary)' }}>
                    <div style={{ fontSize: '1.5rem' }}>🚚</div>
                    <div style={{ fontSize: '0.72rem', color: '#CBD5E1', marginTop: '4px' }}>Van En-Route</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--primary)', fontWeight: 'bold' }}>Moving</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '0.75rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: '1.5rem' }}>🏠</div>
                    <div style={{ fontSize: '0.72rem', color: '#CBD5E1', marginTop: '4px' }}>Final Mile</div>
                    <div style={{ fontSize: '0.65rem', color: '#F59E0B', fontWeight: 'bold' }}>OTP Ready</div>
                  </div>
                </div>

                <div style={{ fontSize: '0.8rem', color: '#94A3B8', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                  <span>AI Route Efficiency:</span>
                  <strong style={{ color: '#F97316' }}>+34% faster</strong>
                </div>
              </div>

              {/* Pillars (Faster, Safer, Closer) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginTop: '1.25rem' }}>
                <div style={{ background: '#FFFFFF', padding: '0.65rem', borderRadius: '10px', textAlign: 'center', border: '1px solid #E2E8F0' }}>
                  <strong style={{ fontSize: '0.8rem', color: 'var(--navy)' }}>Faster</strong>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Express Dispatch</div>
                </div>
                <div style={{ background: '#FFFFFF', padding: '0.65rem', borderRadius: '10px', textAlign: 'center', border: '1px solid #E2E8F0' }}>
                  <strong style={{ fontSize: '0.8rem', color: 'var(--navy)' }}>Safer</strong>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>QR + OTP Proof</div>
                </div>
                <div style={{ background: '#FFFFFF', padding: '0.65rem', borderRadius: '10px', textAlign: 'center', border: '1px solid #E2E8F0' }}>
                  <strong style={{ fontSize: '0.8rem', color: 'var(--navy)' }}>Closer</strong>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Doorstep Pickup</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ── SERVICES SECTION ────────────────────────────────────────────── */}
      <section id="services" style={{ padding: '5rem 1.5rem', background: '#FFFFFF' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3.5rem' }}>
            <span style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Our Delivery Services
            </span>
            <h2 style={{ fontSize: '2.25rem', marginTop: '0.5rem', color: 'var(--navy)' }}>
              Built for Speed, Designed for Security
            </h2>
            <p style={{ marginTop: '0.5rem' }}>
              Whether you are sending a passport across town or shipping e-commerce parcels across states, Intercity handles it with precision.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.75rem' }}>
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ width: 48, height: 48, borderRadius: '14px', background: '#FFF1E7', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Zap size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.6rem' }}>Same-Day Express</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Priority point-to-point dispatch. Driver picks up within 20 minutes and delivers directly to destination.
              </p>
              <Link to="/book" style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                Book Express <ChevronRight size={14} />
              </Link>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ width: 48, height: 48, borderRadius: '14px', background: '#E0F2FE', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Truck size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.6rem' }}>Intercity Parcel Cargo</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Economical and scheduled courier service between major cities with verified tracking checkpoints.
              </p>
              <Link to="/book" style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0284C7', display: 'flex', alignItems: 'center', gap: '4px' }}>
                Calculate Rates <ChevronRight size={14} />
              </Link>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ width: 48, height: 48, borderRadius: '14px', background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <ShieldCheck size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.6rem' }}>Fragile & Secure Items</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Specialized protective packaging and dual QR/OTP verification for electronics, documents, and valuables.
              </p>
              <Link to="/book" style={{ fontSize: '0.85rem', fontWeight: '700', color: '#16A34A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                Protect Package <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── SMART DELIVERY FEATURES (AI & DISPATCH) ────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem', background: '#F8FAFC' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3.5rem', alignItems: 'center' }}>
            <div>
              <span style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                Smart Logistics Intelligence
              </span>
              <h2 style={{ fontSize: '2.25rem', margin: '0.5rem 0 1rem', color: 'var(--navy)' }}>
                Powered by Gemini AI and Real-time Road Routing
              </h2>
              <p style={{ marginBottom: '2rem', lineHeight: '1.7' }}>
                We replaced outdated guesswork with intelligent automation. Senders and drivers get live routing, accurate arrival estimations, and complete visibility.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '10px', background: '#FFF1E7', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '1rem', color: 'var(--navy)' }}>Gemini AI Arrival Prediction</strong>
                    <p style={{ fontSize: '0.85rem', margin: 0 }}>Factors distance, live weather advisory, and rush-hour traffic to give high-accuracy delivery windows.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '10px', background: '#E0F2FE', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <QrCode size={20} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '1rem', color: 'var(--navy)' }}>Dual QR Code & OTP Handover</strong>
                    <p style={{ fontSize: '0.85rem', margin: 0 }}>Driver scans the customer's on-screen QR code via camera for instant tamper-proof delivery verification.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '10px', background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Clock size={20} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '1rem', color: 'var(--navy)' }}>Smart Dispatch Engine</strong>
                    <p style={{ fontSize: '0.85rem', margin: 0 }}>Haversine proximity and driver workload scoring automatically connects your parcel with the nearest available agent.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Mockup Card */}
            <div style={{ background: '#FFFFFF', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sample Shipment</span>
                  <div style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--navy)' }}>TRK-741920</div>
                </div>
                <span className="badge badge-transit">Out for Delivery</span>
              </div>

              <div style={{ background: '#F8FAFC', padding: '1rem', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Gemini AI Predicted ETA</span>
                  <strong style={{ color: 'var(--primary)' }}>~32 mins (03:45 PM)</strong>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#16A34A', marginTop: '4px' }}>
                  Optimal driving conditions along Highway 48
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <Link to="/track" className="btn btn-navy btn-block">
                  Try Live Tracking
                </Link>
                <Link to="/book" className="btn btn-primary btn-block">
                  Ship a Parcel
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION ─────────────────────────────────────────────────── */}
      <section id="faq" style={{ padding: '5rem 1.5rem', background: '#FFFFFF' }}>
        <div style={{ maxWidth: '840px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Frequently Asked Questions</span>
            <h2 style={{ fontSize: '2.25rem', marginTop: '0.5rem', color: 'var(--navy)' }}>Got Questions? We’ve Got Answers.</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              ['How is dynamic pricing calculated?', 'Our pricing engine transparently combines base fare (₹20), weight categories, distance (₹5/km), peak rush hour adjustments (1.25x), and urgency tiers like Express.'],
              ['How does the delivery agent verify delivery?', 'When the parcel is Out for Delivery, the recipient receives a 4-digit OTP and a scannable QR code. The delivery partner scans the QR using their phone camera to complete handover.'],
              ['What happens if I miss the delivery attempt?', 'Our Failed Delivery Management allows you to easily reschedule to a new convenient date and time window directly from the tracking page with up to 3 attempts.'],
              ['Can I chat or call my assigned delivery partner?', 'Yes! Senders and recipients can use the built-in real-time chat or initiate browser-based WebRTC voice calls directly through the tracking page.']
            ].map(([q, a], i) => (
              <div key={i} className="card" style={{ padding: '1.25rem 1.5rem' }}>
                <strong style={{ fontSize: '1rem', color: 'var(--navy)', display: 'block', marginBottom: '0.4rem' }}>{q}</strong>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA BANNER ────────────────────────────────────────────── */}
      <section style={{ padding: '4rem 1.5rem', background: 'var(--navy)', color: '#FFFFFF', textAlign: 'center' }}>
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.25rem', color: '#FFFFFF', marginBottom: '1rem' }}>
            Ready to Experience Modern Logistics?
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '1rem', marginBottom: '2rem' }}>
            Book your first courier pickup in under two minutes with instant pricing and live GPS tracking.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/book" className="btn btn-primary btn-lg">
              Book a Courier Now
            </Link>
            <Link to="/track" className="btn btn-secondary btn-lg" style={{ color: '#0F172A' }}>
              Track an Existing Parcel
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
