import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { 
  Eye, 
  EyeOff, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Truck, 
  User, 
  Mail, 
  Phone, 
  Lock,
  Bike
} from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    password: '', 
    role: 'CUSTOMER',
    vehicleType: 'BIKE',
    vehicleNumber: '',
    licenseNumber: ''
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) {
      e.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Enter a valid email address';
    }
    if (!form.phone.trim()) {
      e.phone = 'Phone number is required';
    } else if (!/^\+?[0-9]{10,14}$/.test(form.phone.replace(/[\s-]/g, ''))) {
      e.phone = 'Enter a valid 10-digit phone number';
    }
    if (!form.password) {
      e.password = 'Password is required';
    } else if (form.password.length < 6) {
      e.password = 'Password must be at least 6 characters';
    }
    return e;
  };

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (errors[field]) setErrors({ ...errors, [field]: '' });
    if (serverError) setServerError('');
  };

  const handleRoleSelect = (role) => {
    setForm({ ...form, role });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valErrors = validate();
    if (Object.keys(valErrors).length > 0) {
      setErrors(valErrors);
      return;
    }

    setLoading(true);
    setServerError('');
    try {
      const { data } = await authAPI.register(form);
      login(data);
      if (data.role === 'ADMIN') navigate('/admin');
      else if (data.role === 'DELIVERY_AGENT') navigate('/agent');
      else navigate('/dashboard');
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Registration failed. Email or phone may already exist.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', background: '#FFFFFF' }}>
      
      {/* ── LEFT BRAND HERO PANE (DARK NAVY) ────────────────────────────── */}
      <div style={{ background: 'var(--navy)', color: '#FFFFFF', padding: '3.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
        
        {/* Decorative ambient gradient */}
        <div style={{ position: 'absolute', top: '-10%', right: '-15%', width: '450px', height: '450px', background: 'radial-gradient(circle, rgba(249,115,22,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(2,132,199,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Top Logo */}
        <div style={{ zIndex: 1 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '1.75rem', fontWeight: '800', fontFamily: 'Plus Jakarta Sans', color: '#FFFFFF' }}>
            intercity<span style={{ color: 'var(--primary)', fontSize: '2.2rem', lineHeight: '0' }}>.</span>
          </Link>
          <div style={{ display: 'inline-block', marginLeft: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', color: '#CBD5E1', fontSize: '0.75rem', fontWeight: '600' }}>
            Express Logistics
          </div>
        </div>

        {/* Center Presentation Graphic & Tagline */}
        <div style={{ margin: '3rem 0', zIndex: 1, maxWidth: '440px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
            <Sparkles size={14} /> Join Intercity Freight Network
          </div>

          <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', fontWeight: '800', lineHeight: '1.15', color: '#FFFFFF', marginBottom: '1.25rem' }}>
            Ship in Minutes.<br />Earn on Every Mile.
          </h2>

          <p style={{ color: '#94A3B8', fontSize: '1rem', lineHeight: '1.65', marginBottom: '2.25rem' }}>
            Create an account to book door-to-door express parcel deliveries or join our courier partner fleet for high-yield daily routes.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(249,115,22,0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle2 size={16} />
              </div>
              <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Instant Account Setup & Booking Activation</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(249,115,22,0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={16} />
              </div>
              <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Encrypted User Profile & Verified Transactions</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(249,115,22,0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Truck size={16} />
              </div>
              <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Real-Time Dispatching with Dynamic Pricing</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div style={{ fontSize: '0.8rem', color: '#64748B', zIndex: 1 }}>
          © {new Date().getFullYear()} Intercity Platform Inc. Fast & Secure.
        </div>
      </div>

      {/* ── RIGHT REGISTER FORM PANE ────────────────────────────────────── */}
      <div style={{ padding: '3rem 2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: '520px', margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <h2 style={{ fontSize: '1.85rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>
            Create Your Account
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
            Get started with India's fastest on-demand intra-city delivery.
          </p>
        </div>

        {serverError && (
          <div style={{ padding: '0.75rem 1rem', background: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: '10px', color: '#B91C1C', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          
          {/* Role Selection Pill Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.5rem' }}>
              I want to join as:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div 
                onClick={() => handleRoleSelect('CUSTOMER')}
                style={{
                  cursor: 'pointer',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  border: form.role === 'CUSTOMER' ? '2px solid var(--primary)' : '1px solid #E2E8F0',
                  background: form.role === 'CUSTOMER' ? 'var(--primary-subtle)' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ color: form.role === 'CUSTOMER' ? 'var(--primary)' : '#64748B' }}>
                  <User size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: '700', color: form.role === 'CUSTOMER' ? 'var(--primary)' : 'var(--navy)' }}>Customer</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Send packages</div>
                </div>
              </div>

              <div 
                onClick={() => handleRoleSelect('DELIVERY_AGENT')}
                style={{
                  cursor: 'pointer',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  border: form.role === 'DELIVERY_AGENT' ? '2px solid var(--primary)' : '1px solid #E2E8F0',
                  background: form.role === 'DELIVERY_AGENT' ? 'var(--primary-subtle)' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ color: form.role === 'DELIVERY_AGENT' ? 'var(--primary)' : '#64748B' }}>
                  <Bike size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: '700', color: form.role === 'DELIVERY_AGENT' ? 'var(--primary)' : 'var(--navy)' }}>Delivery Agent</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Earn & deliver</div>
                </div>
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.4rem' }}>
              Full Name
            </label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Rohan Sharma"
                value={form.name}
                onChange={handleChange('name')}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.6rem',
                  borderRadius: '10px',
                  border: errors.name ? '1px solid #EF4444' : '1px solid #CBD5E1',
                  background: '#F8FAFC',
                  fontSize: '0.925rem',
                  color: 'var(--navy)',
                  outline: 'none'
                }}
              />
            </div>
            {errors.name && <p style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.4rem' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="email"
                placeholder="rohan@example.com"
                value={form.email}
                onChange={handleChange('email')}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.6rem',
                  borderRadius: '10px',
                  border: errors.email ? '1px solid #EF4444' : '1px solid #CBD5E1',
                  background: '#F8FAFC',
                  fontSize: '0.925rem',
                  color: 'var(--navy)',
                  outline: 'none'
                }}
              />
            </div>
            {errors.email && <p style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.email}</p>}
          </div>

          {/* Phone */}
          <div>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.4rem' }}>
              Phone Number
            </label>
            <div style={{ position: 'relative' }}>
              <Phone size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={handleChange('phone')}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.6rem',
                  borderRadius: '10px',
                  border: errors.phone ? '1px solid #EF4444' : '1px solid #CBD5E1',
                  background: '#F8FAFC',
                  fontSize: '0.925rem',
                  color: 'var(--navy)',
                  outline: 'none'
                }}
              />
            </div>
            {errors.phone && <p style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.phone}</p>}
          </div>

          {/* Password */}
          <div>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.4rem' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={handleChange('password')}
                style={{
                  width: '100%',
                  padding: '0.75rem 2.6rem 0.75rem 2.6rem',
                  borderRadius: '10px',
                  border: errors.password ? '1px solid #EF4444' : '1px solid #CBD5E1',
                  background: '#F8FAFC',
                  fontSize: '0.925rem',
                  color: 'var(--navy)',
                  outline: 'none'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.password}</p>}
          </div>

          {/* Conditional Agent Fields */}
          {form.role === 'DELIVERY_AGENT' && (
            <div style={{ padding: '1rem', background: '#F1F5F9', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.825rem', fontWeight: '700', color: 'var(--navy)' }}>Delivery Fleet Details</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', marginBottom: '0.25rem' }}>Vehicle Type</label>
                  <select 
                    value={form.vehicleType} 
                    onChange={handleChange('vehicleType')}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.85rem' }}
                  >
                    <option value="BIKE">Two-Wheeler / Bike</option>
                    <option value="CAR">Car / Hatchback</option>
                    <option value="VAN">Delivery Van / Mini Truck</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', marginBottom: '0.25rem' }}>Vehicle Reg. No</label>
                  <input 
                    type="text" 
                    placeholder="e.g. MH02AB1234" 
                    value={form.vehicleNumber} 
                    onChange={handleChange('vehicleNumber')}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: '0.85rem' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{
              padding: '0.85rem',
              borderRadius: '10px',
              fontSize: '0.95rem',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginTop: '0.5rem'
            }}
          >
            {loading ? (
              <span className="spinner" style={{ width: 18, height: 18, borderTopColor: '#FFF' }} />
            ) : (
              <>
                Create Intercity Account
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
            Sign In Here
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
          <Link to="/" style={{ color: '#94A3B8', fontSize: '0.8rem', textDecoration: 'none' }}>
            ← Back to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
