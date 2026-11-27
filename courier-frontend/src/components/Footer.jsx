import { Link } from 'react-router-dom';
import { Package, Truck, ShieldCheck, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--navy)', color: '#FFFFFF', paddingTop: '4.5rem', paddingBottom: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '3rem', marginBottom: '3.5rem' }}>
          
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '1.6rem', fontWeight: '800', fontFamily: 'Plus Jakarta Sans', color: '#FFFFFF', marginBottom: '1rem' }}>
              intercity<span style={{ color: 'var(--primary)', fontSize: '2rem', lineHeight: '0' }}>.</span>
            </div>
            <p style={{ color: '#94A3B8', fontSize: '0.9rem', lineHeight: '1.65', marginBottom: '1.5rem' }}>
              Fast, intelligent, on-demand courier and freight logistics for individuals and enterprises. From your doorstep to anywhere across India.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#CBD5E1' }}>
                <Truck size={18} />
              </div>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#CBD5E1' }}>
                <Package size={18} />
              </div>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#CBD5E1' }}>
                <ShieldCheck size={18} />
              </div>
            </div>
          </div>

          {/* Quick Services */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', fontWeight: '700', marginBottom: '1.25rem' }}>Services</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem', color: '#94A3B8' }}>
              <li><Link to="/book" style={{ color: 'inherit' }}>Same-Day Express</Link></li>
              <li><Link to="/book" style={{ color: 'inherit' }}>Intercity Parcel Delivery</Link></li>
              <li><Link to="/book" style={{ color: 'inherit' }}>Fragile Item Handling</Link></li>
              <li><Link to="/track" style={{ color: 'inherit' }}>Live GPS Tracking</Link></li>
              <li><Link to="/book" style={{ color: 'inherit' }}>Enterprise Delivery</Link></li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', fontWeight: '700', marginBottom: '1.25rem' }}>Company</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem', color: '#94A3B8' }}>
              <li><Link to="/" style={{ color: 'inherit' }}>About Us</Link></li>
              <li><Link to="/agent" style={{ color: 'inherit' }}>Delivery Partner Network</Link></li>
              <li><Link to="/track" style={{ color: 'inherit' }}>AI ETA Predictor</Link></li>
              <li><Link to="/login" style={{ color: 'inherit' }}>Customer Portal</Link></li>
              <li><Link to="/admin" style={{ color: 'inherit' }}>Admin Control Center</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', fontWeight: '700', marginBottom: '1.25rem' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.88rem', color: '#94A3B8' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Phone size={16} style={{ color: 'var(--primary)' }} />
                <span>+91 1800 233 4567</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Mail size={16} style={{ color: 'var(--primary)' }} />
                <span>support@intercity.delivery</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <MapPin size={16} style={{ color: 'var(--primary)' }} />
                <span>Pune / Mumbai Hub, MH, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.825rem', color: '#64748B' }}>
          <div>
            © {new Date().getFullYear()} <strong>Intercity Logistics Technologies Inc.</strong> All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Security Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
