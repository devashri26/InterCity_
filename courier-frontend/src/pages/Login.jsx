import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await authAPI.login(form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    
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
      setForgotEmail('');
      setTimeout(() => {
        setShowForgotPassword(false);
        setForgotSuccess('');
      }, 8000);
    } catch (err) {
      console.error('Forgot password error:', err);
      const errorMsg = err.response?.data || err.message || 'Failed to process request. Check backend console for the reset link.';
      setForgotError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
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
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-logo">🚀 Inter-City</div>
        <div className="auth-subtitle">Welcome back! Sign in to continue</div>
        <h2>Login</h2>
        {error && <div className="alert alert-danger">❌ {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input className="form-control" type="email" placeholder="you@example.com" required
              value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" placeholder="Enter your password" required
              value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          </div>
          <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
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
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="modal-overlay" onClick={closeForgotPassword}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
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
          </div>
        </div>
      )}
    </div>
  );
}

