import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaTruck, FaHome, FaTachometerAlt, FaBoxOpen, FaMapMarkerAlt, FaUser, FaSignInAlt, FaUserPlus, FaSignOutAlt, FaUserShield } from 'react-icons/fa';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <FaTruck style={{ fontSize: '1.5rem' }} />
        <span>Inter-City</span>
      </Link>
      <div className="nav-links">
        {!user && <Link to="/"><FaHome style={{ fontSize: '1rem' }} /> Home</Link>}
        {user && <Link to="/dashboard"><FaTachometerAlt style={{ fontSize: '1rem' }} /> Dashboard</Link>}
        {user && <Link to="/book"><FaBoxOpen style={{ fontSize: '1rem' }} /> Book Courier</Link>}
        <Link to="/track"><FaMapMarkerAlt style={{ fontSize: '1rem' }} /> Track Parcel</Link>
      </div>
      <div className="nav-user">
        {user ? (
          <>
            <Link to="/profile" className="user-name" style={{ cursor: 'pointer' }}><FaUser style={{ fontSize: '0.9rem' }} /> {user.name}</Link>
            {user.role === 'ADMIN' && <Link to="/admin" className="btn btn-secondary btn-sm"><FaUserShield /> Admin</Link>}
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}><FaSignOutAlt /> Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary btn-sm"><FaSignInAlt /> Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm"><FaUserPlus /> Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

