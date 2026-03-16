import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user } = useAuth();
  return (
    <aside className="sidebar">
      <ul className="sidebar-menu">
        <li><NavLink to="/dashboard"><span className="icon">🏠</span> Dashboard</NavLink></li>
        <li><NavLink to="/book"><span className="icon">📦</span> Book Courier</NavLink></li>
        <li><NavLink to="/track"><span className="icon">📍</span> Track Parcel</NavLink></li>
        <li><NavLink to="/orders"><span className="icon">📋</span> My Orders</NavLink></li>
        {user?.role === 'ADMIN' && (
          <li><NavLink to="/admin"><span className="icon">⚙️</span> Admin Panel</NavLink></li>
        )}
        {user?.role === 'DELIVERY_AGENT' && (
          <li><NavLink to="/agent"><span className="icon">🚚</span> My Deliveries</NavLink></li>
        )}
      </ul>
    </aside>
  );
}
