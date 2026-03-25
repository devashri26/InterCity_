import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { FaTruck, FaExclamationCircle, FaArrowLeft } from 'react-icons/fa';

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', role:'CUSTOMER' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await authAPI.register(form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-logo"><FaTruck style={{ fontSize: '2rem' }} /> Inter-City</div>
        <div className="auth-subtitle">Create your account and start shipping</div>
        <h2>Register</h2>
        {error && <div className="alert alert-danger"><FaExclamationCircle /> {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-control" placeholder="Your full name" required value={form.name} onChange={set('name')} />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input className="form-control" type="email" placeholder="you@example.com" required value={form.email} onChange={set('email')} />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input className="form-control" type="tel" placeholder="+91 XXXXX XXXXX" required value={form.phone} onChange={set('phone')} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" placeholder="Min 6 characters" required minLength={6} value={form.password} onChange={set('password')} />
          </div>
          <div className="form-group">
            <label>Register As</label>
            <select className="form-control" value={form.role} onChange={set('role')}>
              <option value="CUSTOMER">Customer</option>
              <option value="DELIVERY_AGENT">Delivery Agent</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <div className="auth-footer">
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Login here</Link>
        </div>
        <div className="auth-footer" style={{ marginTop:'0.5rem' }}>
          <Link to="/" style={{ color:'var(--text-secondary)', display:'flex', alignItems:'center', gap:'0.5rem', justifyContent:'center', textDecoration: 'none' }}><FaArrowLeft /> Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

