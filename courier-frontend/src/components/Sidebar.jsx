import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  MapPin, 
  Clock, 
  Truck, 
  ShieldAlert, 
  User, 
  CheckCircle, 
  PlusCircle,
  FileText
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="sidebar">
      <div>
        <div style={{ padding: '0.5rem 0.75rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.725rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748B', fontWeight: '700' }}>
            Portal Mode
          </div>
          <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#FFFFFF', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {user?.role === 'ADMIN' ? (
              <><ShieldAlert size={16} style={{ color: '#F59E0B' }} /> Admin Operations</>
            ) : user?.role === 'DELIVERY_AGENT' ? (
              <><Truck size={16} style={{ color: '#10B981' }} /> Delivery Partner</>
            ) : (
              <><Package size={16} style={{ color: 'var(--primary)' }} /> Customer Workspace</>
            )}
          </div>
        </div>

        <ul className="sidebar-menu">
          <li>
            <NavLink to="/dashboard">
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>
          </li>

          {user?.role === 'DELIVERY_AGENT' ? (
            <>
              <li>
                <NavLink to="/agent">
                  <Truck size={18} />
                  <span>Deliveries & QR</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/agent/post">
                  <CheckCircle size={18} />
                  <span>Post Delivery</span>
                </NavLink>
              </li>
            </>
          ) : (
            <>
              <li>
                <NavLink to="/book">
                  <PlusCircle size={18} />
                  <span>Book Courier</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/orders">
                  <FileText size={18} />
                  <span>My Shipments</span>
                </NavLink>
              </li>
            </>
          )}

          <li>
            <NavLink to="/track">
              <MapPin size={18} />
              <span>Live Tracking</span>
            </NavLink>
          </li>

          <li>
            <NavLink to="/profile">
              <User size={18} />
              <span>My Profile</span>
            </NavLink>
          </li>

          {user?.role === 'ADMIN' && (
            <li style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <NavLink to="/admin">
                <ShieldAlert size={18} style={{ color: '#F59E0B' }} />
                <span>Admin Panel</span>
              </NavLink>
            </li>
          )}
        </ul>
      </div>

      {/* User Mini Profile Footer */}
      <div style={{ padding: '0.85rem', background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
            {(user?.name || 'U')[0].toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.825rem', fontWeight: '700', color: '#FFFFFF', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748B', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
              {user?.email}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
