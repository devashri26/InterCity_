import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function Home() {
  return (
    <>
      <Navbar />

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <div style={{ display:'inline-block', background:'rgba(108,99,255,0.15)', border:'1px solid rgba(108,99,255,0.3)', borderRadius:'20px', padding:'0.4rem 1rem', fontSize:'0.85rem', color:'var(--primary)', marginBottom:'1.5rem' }}>
            ⚡ Fast · Reliable · Trackable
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
            ['📦','Easy Booking','Book a courier in under 2 minutes with instant price estimates.'],
            ['📍','Real-Time Tracking','Track your parcel at every step with live status updates.'],
            ['🔐','OTP Confirmation','Secure delivery confirmation ensures your parcel reaches the right person.'],
            ['💰','Price Estimation','Transparent pricing based on weight before you book.'],
            ['🚀','Fast Delivery','Express delivery options available. Same-day in select cities.'],
            ['📊','Order History','View all past and current orders with full tracking history.'],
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
      <section style={{ padding:'4rem 2rem', background:'var(--dark2)' }}>
        <div style={{ maxWidth:'900px', margin:'0 auto' }}>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">4 simple steps to get your parcel delivered</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'1.5rem', marginTop:'2rem' }}>
            {[['1️⃣','Register','Create your free account in seconds'],['2️⃣','Book Courier','Enter parcel details and get a tracking ID'],['3️⃣','Track Parcel','Monitor your delivery in real-time'],['4️⃣','Delivered','Confirm with OTP and you\'re done']].map(([e,t,d]) => (
              <div key={t} style={{ textAlign:'center', padding:'1.5rem' }}>
                <div style={{ width:'60px', height:'60px', background:'rgba(108,99,255,0.2)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem', margin:'0 auto 1rem' }}>{e}</div>
                <h4 style={{ marginBottom:'0.5rem' }}>{t}</h4>
                <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-logo">🚀 Inter-City</div>
        <p>© 2024 Inter-City. All rights reserved.</p>
      </footer>
    </>
  );
}

