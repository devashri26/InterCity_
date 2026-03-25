import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../api/services';
import { FaTruck, FaExclamationCircle, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState(true);

  const token = searchParams.get('token');
  const email = searchParams.get('email');

  useEffect(() => {
    if (!token || !email) {
      setTokenValid(false);
      setError('Invalid reset link');
    }
  }, [token, email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (form.newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await authAPI.resetPassword(email, token, form.newPassword);
      setSuccess('Password reset successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (!tokenValid) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <div className="auth-logo"><FaTruck style={{ fontSize: '2rem' }} /> Inter-City</div>
          <h2>Reset Password</h2>
          <div className="alert alert-danger"><FaExclamationCircle /> {error}</div>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            The reset link is invalid or has expired.
          </p>
          <Link to="/login" className="btn btn-primary btn-block" style={{ textDecoration: 'none' }}>
            <FaArrowLeft /> Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-logo"><FaTruck style={{ fontSize: '2rem' }} /> Inter-City</div>
        <div className="auth-subtitle">Create a new password</div>
        <h2>Reset Password</h2>
        {error && <div className="alert alert-danger"><FaExclamationCircle /> {error}</div>}
        {success && <div className="alert alert-success"><FaCheckCircle /> {success}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>New Password</label>
            <input 
              className="form-control" 
              type="password" 
              placeholder="Enter new password" 
              required
              value={form.newPassword} 
              onChange={e => setForm({...form, newPassword: e.target.value})} 
            />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input 
              className="form-control" 
              type="password" 
              placeholder="Confirm new password" 
              required
              value={form.confirmPassword} 
              onChange={e => setForm({...form, confirmPassword: e.target.value})} 
            />
          </div>
          <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
        
        <div className="auth-footer" style={{ marginTop:'1.5rem' }}>
          <Link to="/login" style={{ color:'var(--primary)', fontWeight: '600', textDecoration: 'none' }}><FaArrowLeft /> Back to Login</Link>
        </div>
      </div>
    </div>
  );
}
