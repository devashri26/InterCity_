import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">🚀 <span>Swift</span>Courier</Link>
      <div className="nav-links">
        {!user && <Link to="/">Home</Link>}
        {user && <Link to="/dashboard">Dashboard</Link>}
        {user && <Link to="/book">Book Courier</Link>}
        <Link to="/track">Track Parcel</Link>
      </div>
      <div className="nav-user">
        {user ? (
          <>
            <span className="user-name">👤 {user.name}</span>
            {user.role === 'ADMIN' && <Link to="/admin" className="btn btn-secondary btn-sm">Admin</Link>}
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

