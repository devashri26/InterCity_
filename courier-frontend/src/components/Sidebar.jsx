import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaHome, FaBox, FaMapMarkerAlt, FaClipboardList, FaUserShield, FaTruck, FaPlus, FaUser } from 'react-icons/fa';

export default function Sidebar() {
  const { user } = useAuth();
  return (
    <aside className="sidebar">
      <ul className="sidebar-menu">
        <li><NavLink to="/dashboard"><span className="icon"><FaHome /></span> Dashboard</NavLink></li>
        {user?.role === 'DELIVERY_AGENT' ? (
          <>
            <li><NavLink to="/agent"><span className="icon"><FaTruck /></span> My Deliveries</NavLink></li>
            <li><NavLink to="/agent/post"><span className="icon"><FaPlus /></span> Post Delivery</NavLink></li>
          </>
        ) : (
          <>
            <li><NavLink to="/book"><span className="icon"><FaBox /></span> Book Courier</NavLink></li>
            <li><NavLink to="/orders"><span className="icon"><FaClipboardList /></span> My Orders</NavLink></li>
          </>
        )}
        <li><NavLink to="/track"><span className="icon"><FaMapMarkerAlt /></span> Track Parcel</NavLink></li>
        <li><NavLink to="/profile"><span className="icon"><FaUser /></span> My Profile</NavLink></li>
        {user?.role === 'ADMIN' && (
          <li><NavLink to="/admin"><span className="icon"><FaUserShield /></span> Admin Panel</NavLink></li>
        )}
      </ul>
    </aside>
  );
}
