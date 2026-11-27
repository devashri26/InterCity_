import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, User, LogOut, Shield, MapPin, Package, LayoutDashboard, Truck } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header-wrapper">
      <nav className="floating-navbar">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <span>intercity</span>
          <span className="dot">.</span>
        </Link>

        {/* Navigation Links */}
        <ul className="nav-menu">
          <li><Link to="/book" className="nav-link">Send</Link></li>
          <li><Link to="/track" className="nav-link">Track</Link></li>
          {user && <li><Link to="/dashboard" className="nav-link">Dashboard</Link></li>}
          {user && user.role === 'DELIVERY_AGENT' && <li><Link to="/agent" className="nav-link">Partner Hub</Link></li>}
          {user && user.role === 'ADMIN' && <li><Link to="/admin" className="nav-link">Admin</Link></li>}
          <li><a href="/#services" className="nav-link">Services</a></li>
          <li><a href="/#faq" className="nav-link">Support</a></li>
        </ul>

        {/* Action Controls */}
        <div className="nav-actions">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.9rem',
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--bg-tertiary)',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  color: 'var(--navy)'
                }}
              >
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem' }}>
                  {(user.name || 'U')[0].toUpperCase()}
                </div>
                <span>{user.name?.split(' ')[0]}</span>
                {user.role !== 'CUSTOMER' && (
                  <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: '8px', background: user.role === 'ADMIN' ? '#FEF3C7' : '#DCFCE7', color: user.role === 'ADMIN' ? '#B45309' : '#166534', fontWeight: 'bold' }}>
                    {user.role === 'ADMIN' ? 'Admin' : 'Agent'}
                  </span>
                )}
              </Link>
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                title="Logout"
                style={{ color: 'var(--text-secondary)', padding: '0.5rem' }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-ghost" style={{ padding: '0.55rem 1.15rem' }}>
                Log in
              </Link>
              <Link to="/book" className="btn btn-navy" style={{ padding: '0.55rem 1.25rem' }}>
                <span>Ship Now</span>
                <span style={{ color: 'var(--primary)', display: 'inline-flex', marginLeft: '2px' }}>
                  <ArrowRight size={15} />
                </span>
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
