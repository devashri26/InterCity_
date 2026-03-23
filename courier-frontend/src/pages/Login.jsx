import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
<<<<<<< HEAD
  const [showPassword, setShowPassword] = useState(false);
=======
>>>>>>> a0c1a431e0502129426a5f051d2549bacba1b5c8
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email.trim()) {
      e.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Enter a valid email address';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
<<<<<<< HEAD
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    setServerError('');
=======
    setLoading(true);
    setError('');
>>>>>>> a0c1a431e0502129426a5f051d2549bacba1b5c8
    try {
      const { data } = await authAPI.login(form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
<<<<<<< HEAD
    setForgotLoading(true);
    setForgotError('');
    setForgotSuccess('');
    try {
      await authAPI.forgotPassword(forgotEmail);
      setForgotSuccess('Password reset link sent to your email. Please check your inbox.');
=======
    
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setForgotError('Please enter a valid email address');
      return;
    }
    
    setForgotLoading(true);
    setForgotError('');
    setForgotSuccess('');
    
    try {
      await authAPI.forgotPassword(forgotEmail);
      setForgotSuccess('✓ Password reset initiated! Check your email inbox (and spam folder). If you don\'t receive the email, check the backend console for the reset link.');
>>>>>>> a0c1a431e0502129426a5f051d2549bacba1b5c8
      setForgotEmail('');
      setTimeout(() => {
        setShowForgotPassword(false);
        setForgotSuccess('');
<<<<<<< HEAD
      }, 3000);
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Failed to send reset email');
=======
      }, 8000);
    } catch (err) {
      console.error('Forgot password error:', err);
      const errorMsg = err.response?.data || err.message || 'Failed to process request. Check backend console for the reset link.';
      setForgotError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
>>>>>>> a0c1a431e0502129426a5f051d2549bacba1b5c8
    } finally {
      setForgotLoading(false);
    }
  };

  const closeForgotPassword = () => {
    setShowForgotPassword(false);
    setForgotEmail('');
    setForgotError('');
    setForgotSuccess('');
  };

  return (
    <div className="login-page">
      {/* Background blobs */}
      <div className="login-blob login-blob--1" />
      <div className="login-blob login-blob--2" />

      <div className="login-card">
        {/* Brand */}
        <div className="login-brand">
          <div className="login-brand__icon">🚀</div>
          <span className="login-brand__name">Inter-City</span>
        </div>

        <h1 className="login-title">Welcome back 👋</h1>
        <p className="login-subtitle">Sign in to manage your deliveries</p>

        {/* Server error */}
        {serverError && (
          <div className="login-alert" role="alert">
            <span className="login-alert__icon">⚠️</span>
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="login-form">
          {/* Email */}
          <div className={`lf-group ${errors.email ? 'lf-group--error' : ''}`}>
            <label htmlFor="email" className="lf-label">Email address</label>
            <div className="lf-input-wrap">
              <span className="lf-icon">✉️</span>
              <input
                id="email"
                type="email"
                className="lf-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange('email')}
                autoComplete="email"
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
            </div>
            {errors.email && (
              <span id="email-error" className="lf-error">{errors.email}</span>
            )}
          </div>

          {/* Password */}
          <div className={`lf-group ${errors.password ? 'lf-group--error' : ''}`}>
            <label htmlFor="password" className="lf-label">Password</label>
            <div className="lf-input-wrap">
              <span className="lf-icon">🔒</span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="lf-input"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange('password')}
                autoComplete="current-password"
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              <button
                type="button"
                className="lf-toggle-pw"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && (
              <span id="password-error" className="lf-error">{errors.password}</span>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="login-spinner" />
                Signing in...
              </>
            ) : (
              <>
                <span>🔐</span>
                Sign In
              </>
            )}
          </button>
        </form>
<<<<<<< HEAD

        <div className="login-divider"><span>or</span></div>

        <div className="login-footer">
          <button
            type="button"
            onClick={() => setShowForgotPassword(true)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              cursor: 'pointer',
              textDecoration: 'underline',
              marginBottom: '0.75rem',
            }}
          >
            Forgot Password?
          </button>
          <p>
            Don&apos;t have an account?{' '}
            <Link to="/register" className="login-link">
              Create one
            </Link>
          </p>
          <Link to="/" className="login-back">
            ← Back to Home
          </Link>
=======
        <div className="auth-footer">
          <button 
            type="button" 
            onClick={() => setShowForgotPassword(true)}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Forgot Password?
          </button>
        </div>
        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
        <div className="auth-footer" style={{ marginTop:'0.5rem' }}>
          <Link to="/" style={{ color:'var(--text-muted)' }}>← Back to Home</Link>
>>>>>>> a0c1a431e0502129426a5f051d2549bacba1b5c8
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="modal-overlay" onClick={closeForgotPassword}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
<<<<<<< HEAD
            <button className="modal-close" onClick={closeForgotPassword}>✕</button>
            <h3>Reset Password</h3>
            {forgotError && <div className="alert alert-danger">❌ {forgotError}</div>}
            {forgotSuccess && <div className="alert alert-success">✓ {forgotSuccess}</div>}
            
            <form onSubmit={handleForgotPassword}>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  className="form-control" 
                  type="email" 
                  placeholder="Enter your registered email" 
                  required
                  value={forgotEmail} 
                  onChange={e => setForgotEmail(e.target.value)} 
                />
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                We'll send you a link to reset your password
              </p>
              <button className="btn btn-primary btn-block" disabled={forgotLoading}>
                {forgotLoading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
=======
            <button className="modal-close" onClick={closeForgotPassword} aria-label="Close">✕</button>
            <h3>🔐 Reset Password</h3>
            
            {forgotError && (
              <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                ❌ {forgotError}
              </div>
            )}
            
            {forgotSuccess && (
              <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
                {forgotSuccess}
              </div>
            )}
            
            {!forgotSuccess && (
              <>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem', textAlign: 'center' }}>
                  Enter your email address and we'll send you a link to reset your password
                </p>
                
                <form onSubmit={handleForgotPassword}>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input 
                      className="form-control" 
                      type="email" 
                      placeholder="Enter your registered email" 
                      required
                      autoFocus
                      value={forgotEmail} 
                      onChange={e => setForgotEmail(e.target.value)} 
                    />
                  </div>
                  
                  <button 
                    className="btn btn-primary btn-block" 
                    type="submit"
                    disabled={forgotLoading}
                    style={{ marginTop: '1.5rem' }}
                  >
                    {forgotLoading ? '📧 Sending...' : '📧 Send Reset Link'}
                  </button>
                </form>
              </>
            )}
>>>>>>> a0c1a431e0502129426a5f051d2549bacba1b5c8
          </div>
        </div>
      )}
    </div>
  );
}
