import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { FaBolt, FaCheckCircle, FaBox, FaMapMarkerAlt, FaShieldAlt, FaRupeeSign, FaRocket, FaClipboardList, FaUserPlus, FaBoxOpen, FaMapMarkedAlt, FaTruck } from 'react-icons/fa';

export default function Home() {
  return (
    <>
      <Navbar />

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <div style={{ display:'inline-block', background:'rgba(108, 92, 231, 0.1)', border:'1px solid rgba(108, 92, 231, 0.2)', borderRadius:'var(--border-radius-pill)', padding:'0.5rem 1.25rem', fontSize:'14px', color:'var(--primary)', marginBottom:'1.5rem', fontWeight:'600', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <FaBolt /> Fast · Reliable · Trackable
          </div>
          <h1>Deliver Anything,<br /><span className="highlight">Anywhere, Anytime</span></h1>
          <p>Book a courier in minutes, track it in real-time, and get it delivered safely to your doorstep.</p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
            <Link to="/track" className="btn btn-secondary btn-lg">Track Parcel</Link>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-section">
        <div className="stats-grid">
          {[['12,400+','Parcels Delivered'],['98%','On-Time Delivery'],['500+','Delivery Agents'],['50+','Cities Covered']].map(([n,l]) => (
            <div className="stat-card" key={l}>
              <div className="stat-number">{n}</div>
              <div className="stat-label">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section">
        <h2 className="section-title">Why Choose Inter-City?</h2>
        <p className="section-subtitle">Everything you need for seamless parcel delivery</p>
        <div className="features-grid">
          {[
            [<FaBox />, 'Easy Booking', 'Book a courier in under 2 minutes with instant price estimates.'],
            [<FaMapMarkerAlt />, 'Real-Time Tracking', 'Track your parcel at every step with live status updates.'],
            [<FaShieldAlt />, 'OTP Confirmation', 'Secure delivery confirmation ensures your parcel reaches the right person.'],
            [<FaRupeeSign />, 'Price Estimation', 'Transparent pricing based on weight before you book.'],
            [<FaRocket />, 'Fast Delivery', 'Express delivery options available. Same-day in select cities.'],
            [<FaClipboardList />, 'Order History', 'View all past and current orders with full tracking history.'],
          ].map(([icon, title, desc]) => (
            <div className="feature-card" key={title}>
              <div className="feature-icon">{icon}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding:'5rem 2rem', background:'var(--bg-primary)' }}>
        <div style={{ maxWidth:'1000px', margin:'0 auto' }}>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">4 simple steps to get your parcel delivered</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'2rem', marginTop:'3rem' }}>
            {[
              [<FaUserPlus />, 'Register', 'Create your free account in seconds'],
              [<FaBoxOpen />, 'Book Courier', 'Enter parcel details and get a tracking ID'],
              [<FaMapMarkedAlt />, 'Track Parcel', 'Monitor your delivery in real-time'],
              [<FaCheckCircle />, 'Delivered', 'Confirm with OTP and you\'re done']
            ].map(([icon, t, d]) => (
              <div key={t} style={{ textAlign:'center', padding:'2rem 1.5rem', background:'var(--bg-secondary)', borderRadius:'var(--border-radius)', border:'1px solid var(--border)' }}>
                <div style={{ width:'70px', height:'70px', background:'rgba(108, 92, 231, 0.1)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2rem', margin:'0 auto 1.25rem', color:'var(--primary)' }}>{icon}</div>
                <h4 style={{ marginBottom:'0.5rem', color:'var(--text-primary)', fontWeight:'600', fontSize:'16px' }}>{t}</h4>
                <p style={{ color:'var(--text-secondary)', fontSize:'14px', lineHeight:'1.6' }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-logo"><FaTruck style={{ fontSize: '1.25rem' }} /> Inter-City</div>
        <p>© 2024 Inter-City Courier Management. All rights reserved.</p>
      </footer>
    </>
  );
}

