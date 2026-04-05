import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import {
  FaUserShield, FaBox, FaTruck, FaCheckCircle, FaSearch, FaUsers,
  FaChartBar, FaTrash, FaEdit, FaKey, FaSave, FaTimes, FaEye,
  FaMapMarkerAlt, FaRupeeSign, FaClipboardList, FaUserTie,
  FaExclamationCircle, FaCheck, FaUserPlus, FaFilter, FaHistory,
  FaSync, FaExclamationTriangle
} from 'react-icons/fa';

const STATUSES = ['BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const ROLES = ['CUSTOMER', 'DELIVERY_AGENT', 'ADMIN'];
const ROLE_COLORS = { CUSTOMER: '#7C3AED', DELIVERY_AGENT: '#10B981', ADMIN: '#F59E0B' };
const STATUS_COLORS = {
  BOOKED: '#9CA3AF', PICKED_UP: '#7C3AED', IN_TRANSIT: '#F59E0B',
  OUT_FOR_DELIVERY: '#3B82F6', DELIVERED: '#10B981'
};

export default function Admin() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [couriers, setCouriers] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingCouriers, setLoadingCouriers] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Modals
  const [statusModal, setStatusModal] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [userModal, setUserModal] = useState(null);
  const [historyModal, setHistoryModal] = useState(null);
  const [pwModal, setPwModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [courierSearch, setCourierSearch] = useState('');
  const [courierStatusFilter, setCourierStatusFilter] = useState('ALL');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Load everything on mount — don't wait for tab switches
  const loadAll = async () => {
    setError(null);
    // Stats + analytics
    setLoadingStats(true);
    try {
      const [statsRes, analyticsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAnalytics(),
      ]);
      setStats(statsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (e) {
      setError('Failed to load dashboard data. Make sure you are logged in as Admin.');
    } finally {
      setLoadingStats(false);
    }

    // Users
    setLoadingUsers(true);
    try {
      const { data } = await adminAPI.getUsers();
      setUsers(data);
    } catch (_) {}
    finally { setLoadingUsers(false); }

    // Couriers
    setLoadingCouriers(true);
    try {
      const { data } = await adminAPI.getCouriers();
      setCouriers(data);
    } catch (_) {}
    finally { setLoadingCouriers(false); }
  };

  useEffect(() => { loadAll(); }, []);

  // Derived
  const agents = users.filter(u => u.role === 'DELIVERY_AGENT');

  const filteredUsers = users.filter(u => {
    const q = userSearch.toLowerCase();
    const matchSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.phone?.includes(q);
    return matchSearch && (userRoleFilter === 'ALL' || u.role === userRoleFilter);
  });

  const filteredCouriers = couriers.filter(c => {
    const q = courierSearch.toLowerCase();
    const matchSearch = !q || c.trackingId?.toLowerCase().includes(q) ||
      c.receiverName?.toLowerCase().includes(q) || c.destination?.toLowerCase().includes(q) ||
      c.sender?.name?.toLowerCase().includes(q);
    return matchSearch && (courierStatusFilter === 'ALL' || c.status === courierStatusFilter);
  });

  // Actions
  const handleStatusUpdate = async (trackingId, status, location) => {
    try {
      await adminAPI.updateCourierStatus(trackingId, status, location || 'Admin Update');
      setStatusModal(null);
      showToast(`Status updated to ${status.replace(/_/g, ' ')}`);
      const { data } = await adminAPI.getCouriers();
      setCouriers(data);
      const { data: s } = await adminAPI.getStats();
      setStats(s);
    } catch (e) { showToast(e.response?.data?.message || 'Update failed', 'error'); }
  };

  const handleAssignAgent = async (trackingId, agentId) => {
    try {
      await adminAPI.assignAgent(trackingId, agentId);
      setAssignModal(null);
      showToast('Agent assigned successfully');
      const { data } = await adminAPI.getCouriers();
      setCouriers(data);
    } catch (e) { showToast(e.response?.data?.message || 'Assignment failed', 'error'); }
  };

  const handleUserSave = async (id, data) => {
    try {
      await adminAPI.updateUser(id, data);
      setUserModal(null);
      showToast('User updated successfully');
      const res = await adminAPI.getUsers();
      setUsers(res.data);
      const s = await adminAPI.getStats();
      setStats(s.data);
    } catch (_) { showToast('Update failed', 'error'); }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      if (deleteConfirm.type === 'user') await adminAPI.deleteUser(deleteConfirm.id);
      else await adminAPI.deleteCourier(deleteConfirm.id);
      setDeleteConfirm(null);
      showToast(`Deleted successfully`);
      loadAll();
    } catch (_) { showToast('Delete failed', 'error'); }
  };

  const handleResetPw = async (userId, newPassword) => {
    try {
      await adminAPI.resetUserPassword(userId, newPassword);
      setPwModal(null);
      showToast('Password reset successfully');
    } catch (_) { showToast('Reset failed', 'error'); }
  };

  const openHistory = async (trackingId) => {
    try {
      const { data } = await adminAPI.getTrackingHistory(trackingId);
      setHistoryModal({ trackingId, history: data });
    } catch (_) { showToast('Could not load history', 'error'); }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <FaChartBar /> },
    { id: 'users',    label: `Users (${users.length})`, icon: <FaUsers /> },
    { id: 'couriers', label: `Couriers (${couriers.length})`, icon: <FaBox /> },
  ];

  return (
    <DashboardLayout>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1><FaUserShield /> Admin Panel</h1>
          <p>Manage users, couriers, and view platform analytics</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={loadAll}><FaSync /> Refresh All</button>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`alert ${toast.type === 'success' ? 'alert-success' : 'alert-danger'}`} style={{ marginBottom: '1rem' }}>
          {toast.type === 'success' ? <FaCheck /> : <FaExclamationCircle />} {toast.msg}
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <FaExclamationTriangle /> {error}
        </div>
      )}

      <div className="tab-bar">
        {tabs.map(t => (
          <button key={t.id} className={`tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <OverviewTab
          stats={stats} analytics={analytics}
          loading={loadingStats}
          couriers={couriers} users={users}
        />
      )}

      {tab === 'users' && (
        <UsersTab
          users={filteredUsers} loading={loadingUsers}
          search={userSearch} onSearch={setUserSearch}
          roleFilter={userRoleFilter} onRoleFilter={setUserRoleFilter}
          onEdit={u => setUserModal({ ...u })}
          onDelete={u => setDeleteConfirm({ type: 'user', id: u.userId, label: u.name })}
          onResetPw={u => setPwModal({ userId: u.userId, name: u.name })}
        />
      )}

      {tab === 'couriers' && (
        <CouriersTab
          couriers={filteredCouriers} loading={loadingCouriers}
          search={courierSearch} onSearch={setCourierSearch}
          statusFilter={courierStatusFilter} onStatusFilter={setCourierStatusFilter}
          onUpdateStatus={c => setStatusModal({ trackingId: c.trackingId, status: c.status })}
          onAssign={c => setAssignModal({ trackingId: c.trackingId, currentAgent: c.assignedAgent })}
          onHistory={c => openHistory(c.trackingId)}
          onDelete={c => setDeleteConfirm({ type: 'courier', id: c.trackingId, label: c.trackingId })}
        />
      )}

      {/* Modals */}
      {statusModal && (
        <StatusModal trackingId={statusModal.trackingId} currentStatus={statusModal.status}
          onSave={handleStatusUpdate} onClose={() => setStatusModal(null)} />
      )}
      {assignModal && (
        <AssignModal trackingId={assignModal.trackingId} agents={agents}
          currentAgent={assignModal.currentAgent}
          onSave={handleAssignAgent} onClose={() => setAssignModal(null)} />
      )}
      {userModal && (
        <UserEditModal user={userModal} onSave={handleUserSave} onClose={() => setUserModal(null)} />
      )}
      {historyModal && (
        <HistoryModal trackingId={historyModal.trackingId} history={historyModal.history}
          onClose={() => setHistoryModal(null)} />
      )}
      {pwModal && (
        <ResetPwModal name={pwModal.name}
          onSave={pw => handleResetPw(pwModal.userId, pw)} onClose={() => setPwModal(null)} />
      )}
      {deleteConfirm && (
        <ConfirmModal label={deleteConfirm.label}
          onConfirm={handleDelete} onClose={() => setDeleteConfirm(null)} />
      )}
    </DashboardLayout>
  );
}

// ── Overview Tab ──────────────────────────────────────────────────────────────
function OverviewTab({ stats, analytics, loading, couriers, users }) {
  if (loading) return <div className="spinner" />;
  if (!stats) return null;

  const statCards = [
    { icon: '👥', value: stats.totalUsers,    label: 'Total Customers',   color: '#7C3AED' },
    { icon: '🚴', value: stats.totalAgents,   label: 'Delivery Agents',   color: '#10B981' },
    { icon: '📦', value: stats.totalCouriers, label: 'Total Couriers',    color: '#F59E0B' },
    { icon: '🚚', value: stats.active,        label: 'Active Deliveries', color: '#3B82F6' },
    { icon: '✅', value: stats.delivered,     label: 'Delivered',         color: '#10B981' },
    { icon: '⏳', value: stats.pending,       label: 'Pending Pickup',    color: '#9CA3AF' },
    { icon: '💰', value: `₹${Number(stats.revenue || 0).toLocaleString('en-IN')}`, label: 'Total Revenue', color: '#EF4444' },
  ];

  // Recent 5 couriers
  const recent = [...couriers].reverse().slice(0, 5);

  return (
    <div>
      {/* Stat cards */}
      <div className="admin-stats-grid">
        {statCards.map(s => (
          <div className="admin-stat-card" key={s.label} style={{ borderLeftColor: s.color }}>
            <div className="admin-stat-icon" style={{ background: s.color + '18', fontSize: '1.5rem' }}>{s.icon}</div>
            <div>
              <div className="admin-stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="admin-stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-overview-grid">
        {/* Status breakdown */}
        {analytics?.statusBreakdown && Object.keys(analytics.statusBreakdown).length > 0 && (
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 className="section-heading" style={{ fontSize: 14, marginBottom: '1.25rem' }}>
              <FaBox style={{ marginRight: 6 }} /> Courier Status Breakdown
            </h3>
            {Object.entries(analytics.statusBreakdown).map(([key, val]) => {
              const total = Object.values(analytics.statusBreakdown).reduce((a, b) => a + b, 0);
              const pct = total > 0 ? Math.round((val / total) * 100) : 0;
              const color = STATUS_COLORS[key] || '#9CA3AF';
              return (
                <div key={key} style={{ marginBottom: '0.875rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                    <span style={{ fontWeight: 500 }}>{key.replace(/_/g, ' ')}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{val} &nbsp;<span style={{ color: 'var(--text-muted)' }}>({pct}%)</span></span>
                  </div>
                  <div style={{ height: 8, background: 'var(--bg-tertiary)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 4, transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Revenue bar chart */}
        {analytics?.revenueByMonth && (
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 className="section-heading" style={{ fontSize: 14, marginBottom: '1.25rem' }}>
              <FaRupeeSign style={{ marginRight: 6 }} /> Revenue — Last 6 Months
            </h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: 110, paddingTop: '1rem' }}>
              {Object.entries(analytics.revenueByMonth).map(([month, rev]) => {
                const max = Math.max(...Object.values(analytics.revenueByMonth), 1);
                const h = Math.max((rev / max) * 80, rev > 0 ? 8 : 4);
                return (
                  <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {rev > 0 ? `₹${Math.round(rev)}` : '—'}
                    </div>
                    <div style={{
                      width: '100%', background: rev > 0 ? 'var(--primary)' : 'var(--bg-tertiary)',
                      borderRadius: '4px 4px 0 0', height: `${h}px`, transition: 'height 0.5s ease'
                    }} />
                    <div style={{ fontSize: 10, color: 'var(--text-secondary)', textAlign: 'center' }}>
                      {month.split(' ')[0]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Top destinations */}
        {analytics?.topDestinations && Object.keys(analytics.topDestinations).length > 0 && (
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 className="section-heading" style={{ fontSize: 14, marginBottom: '1.25rem' }}>
              <FaMapMarkerAlt style={{ marginRight: 6 }} /> Top Destinations
            </h3>
            {Object.entries(analytics.topDestinations).map(([dest, count], i) => {
              const max = Math.max(...Object.values(analytics.topDestinations), 1);
              return (
                <div key={dest} style={{ marginBottom: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 16, textAlign: 'right' }}>{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <span style={{ fontWeight: 500 }}>{dest}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{count}</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(count / max) * 100}%`, background: 'var(--secondary)', borderRadius: 4 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Recent couriers */}
        {recent.length > 0 && (
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 className="section-heading" style={{ fontSize: 14, marginBottom: '1.25rem' }}>
              <FaClipboardList style={{ marginRight: 6 }} /> Recent Orders
            </h3>
            {recent.map(c => (
              <div key={c.courierId} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.625rem 0', borderBottom: '1px solid var(--border-light)', fontSize: 13
              }}>
                <div>
                  <code style={{ color: 'var(--primary)', fontSize: 12 }}>{c.trackingId}</code>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 2 }}>
                    {c.sender?.name || '—'} → {c.receiverName}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <StatusBadge status={c.status} />
                  <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 2 }}>₹{c.price}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Users Tab ─────────────────────────────────────────────────────────────────
function UsersTab({ users, loading, search, onSearch, roleFilter, onRoleFilter, onEdit, onDelete, onResetPw }) {
  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <FaSearch className="search-icon" />
          <input className="form-control" placeholder="Search name, email, phone…" value={search} onChange={e => onSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <FaFilter style={{ color: 'var(--text-muted)', fontSize: 13 }} />
          <select className="form-control" style={{ width: 160 }} value={roleFilter} onChange={e => onRoleFilter(e.target.value)}>
            <option value="ALL">All Roles</option>
            {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
          </select>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3><FaUsers style={{ marginRight: 6 }} /> Users ({users.length})</h3>
        </div>
        {loading ? <div className="spinner" /> : users.length === 0 ? (
          <div className="empty-state">No users found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Email</th><th>Phone</th>
                  <th>Role</th><th>City</th><th>Joined</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.userId}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="user-avatar-sm" style={{
                          background: (ROLE_COLORS[u.role] || '#9CA3AF') + '22',
                          color: ROLE_COLORS[u.role] || '#9CA3AF'
                        }}>
                          {(u.name || 'U')[0].toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td style={{ fontSize: 13 }}>{u.phone || '—'}</td>
                    <td>
                      <span className="role-badge" style={{
                        background: (ROLE_COLORS[u.role] || '#9CA3AF') + '18',
                        color: ROLE_COLORS[u.role] || '#9CA3AF'
                      }}>
                        {u.role?.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{u.city || '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn btn-secondary btn-sm" title="Edit user" onClick={() => onEdit(u)}><FaEdit /></button>
                        <button className="btn btn-secondary btn-sm" title="Reset password" onClick={() => onResetPw(u)}><FaKey /></button>
                        <button className="btn btn-danger btn-sm" title="Delete user" onClick={() => onDelete(u)}><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Couriers Tab ──────────────────────────────────────────────────────────────
function CouriersTab({ couriers, loading, search, onSearch, statusFilter, onStatusFilter, onUpdateStatus, onAssign, onHistory, onDelete }) {
  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <FaSearch className="search-icon" />
          <input className="form-control" placeholder="Search tracking ID, receiver, destination, sender…" value={search} onChange={e => onSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <FaFilter style={{ color: 'var(--text-muted)', fontSize: 13 }} />
          <select className="form-control" style={{ width: 190 }} value={statusFilter} onChange={e => onStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3><FaBox style={{ marginRight: 6 }} /> Couriers ({couriers.length})</h3>
        </div>
        {loading ? <div className="spinner" /> : couriers.length === 0 ? (
          <div className="empty-state">No couriers found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Tracking ID</th><th>Sender</th><th>Receiver</th><th>Destination</th>
                  <th>Weight</th><th>Price</th><th>Payment</th><th>Agent</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[...couriers].reverse().map(c => (
                  <tr key={c.courierId}>
                    <td><code style={{ color: 'var(--primary)', fontSize: 12 }}>{c.trackingId}</code></td>
                    <td style={{ fontSize: 13 }}>{c.sender?.name || '—'}</td>
                    <td style={{ fontSize: 13 }}>{c.receiverName}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{c.destination}</td>
                    <td style={{ fontSize: 13 }}>{c.weight} kg</td>
                    <td style={{ fontSize: 13, fontWeight: 600 }}>₹{c.price}</td>
                    <td>
                      <span className={`badge ${
                        c.paymentStatus === 'PAID' ? 'badge-delivered' :
                        c.paymentStatus === 'FAILED' ? 'badge-out' : 'badge-booked'
                      }`} style={{ fontSize: 11 }}>
                        {c.paymentStatus || 'PENDING'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {c.assignedAgent?.name
                        ? <span style={{ color: 'var(--secondary)', fontWeight: 500 }}>{c.assignedAgent.name}</span>
                        : <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="btn btn-primary btn-sm" title="Update status" onClick={() => onUpdateStatus(c)}><FaEdit /></button>
                        <button className="btn btn-secondary btn-sm" title="Assign agent" onClick={() => onAssign(c)}><FaUserPlus /></button>
                        <button className="btn btn-secondary btn-sm" title="View history" onClick={() => onHistory(c)}><FaHistory /></button>
                        <Link to={`/track?id=${c.trackingId}`} className="btn btn-secondary btn-sm" title="Track" style={{ textDecoration: 'none' }}><FaEye /></Link>
                        <button className="btn btn-danger btn-sm" title="Delete" onClick={() => onDelete(c)}><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Modals ────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: wide ? 580 : 460, width: '90%' }}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function StatusModal({ trackingId, currentStatus, onSave, onClose }) {
  const [status, setStatus] = useState(currentStatus);
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async () => {
    setSaving(true);
    await onSave(trackingId, status, location);
    setSaving(false);
  };
  return (
    <Modal title="Update Delivery Status" onClose={onClose}>
      <div className="form-group">
        <label>Tracking ID</label>
        <input className="form-control" value={trackingId} readOnly style={{ background: 'var(--bg-secondary)' }} />
      </div>
      <div className="form-group">
        <label>New Status</label>
        <select className="form-control" value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label>Location Note <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
        <input className="form-control" placeholder="e.g. Mumbai Sorting Hub" value={location} onChange={e => setLocation(e.target.value)} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit} disabled={saving}>
          <FaSave /> {saving ? 'Saving…' : 'Update Status'}
        </button>
        <button className="btn btn-secondary" onClick={onClose}><FaTimes /></button>
      </div>
    </Modal>
  );
}

function AssignModal({ trackingId, agents, currentAgent, onSave, onClose }) {
  const [agentId, setAgentId] = useState(currentAgent?.userId?.toString() || '');
  const [saving, setSaving] = useState(false);
  const submit = async () => {
    setSaving(true);
    await onSave(trackingId, agentId);
    setSaving(false);
  };
  return (
    <Modal title="Assign Delivery Agent" onClose={onClose}>
      <div className="form-group">
        <label>Tracking ID</label>
        <input className="form-control" value={trackingId} readOnly style={{ background: 'var(--bg-secondary)' }} />
      </div>
      <div className="form-group">
        <label>Select Agent</label>
        {agents.length === 0
          ? <div className="alert alert-info" style={{ marginTop: 0 }}>No delivery agents registered yet.</div>
          : <select className="form-control" value={agentId} onChange={e => setAgentId(e.target.value)}>
              <option value="">— Select an agent —</option>
              {agents.map(a => (
                <option key={a.userId} value={a.userId}>
                  {a.name}{a.agentZone ? ` · ${a.agentZone}` : ''}{a.vehicleType ? ` (${a.vehicleType})` : ''}
                </option>
              ))}
            </select>
        }
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-primary" style={{ flex: 1 }} disabled={!agentId || saving} onClick={submit}>
          <FaUserPlus /> {saving ? 'Assigning…' : 'Assign Agent'}
        </button>
        <button className="btn btn-secondary" onClick={onClose}><FaTimes /></button>
      </div>
    </Modal>
  );
}

function UserEditModal({ user, onSave, onClose }) {
  const [form, setForm] = useState({ ...user });
  const [saving, setSaving] = useState(false);
  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async () => { setSaving(true); await onSave(form.userId, form); setSaving(false); };
  return (
    <Modal title="Edit User" onClose={onClose} wide>
      <div className="form-row">
        <div className="form-group"><label>Full Name</label><input name="name" className="form-control" value={form.name || ''} onChange={ch} /></div>
        <div className="form-group"><label>Phone</label><input name="phone" className="form-control" value={form.phone || ''} onChange={ch} /></div>
      </div>
      <div className="form-row">
        <div className="form-group"><label>City</label><input name="city" className="form-control" value={form.city || ''} onChange={ch} /></div>
        <div className="form-group"><label>State</label><input name="state" className="form-control" value={form.state || ''} onChange={ch} /></div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Role</label>
          <select name="role" className="form-control" value={form.role || ''} onChange={ch}>
            {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div className="form-group"><label>PIN Code</label><input name="pincode" className="form-control" value={form.pincode || ''} onChange={ch} /></div>
      </div>
      {form.role === 'DELIVERY_AGENT' && (
        <>
          <div className="form-row">
            <div className="form-group">
              <label>Vehicle Type</label>
              <select name="vehicleType" className="form-control" value={form.vehicleType || ''} onChange={ch}>
                <option value="">Select</option>
                {['Bike', 'Car', 'Bicycle', 'Van'].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Vehicle Number</label><input name="vehicleNumber" className="form-control" value={form.vehicleNumber || ''} onChange={ch} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>License Number</label><input name="licenseNumber" className="form-control" value={form.licenseNumber || ''} onChange={ch} /></div>
            <div className="form-group"><label>Service Zone</label><input name="agentZone" className="form-control" value={form.agentZone || ''} onChange={ch} /></div>
          </div>
        </>
      )}
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit} disabled={saving}>
          <FaSave /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
        <button className="btn btn-secondary" onClick={onClose}><FaTimes /> Cancel</button>
      </div>
    </Modal>
  );
}

function HistoryModal({ trackingId, history, onClose }) {
  const icons = { BOOKED: '📦', PICKED_UP: '🚚', IN_TRANSIT: '🛣️', OUT_FOR_DELIVERY: '🏠', DELIVERED: '✅' };
  return (
    <Modal title={`History · ${trackingId}`} onClose={onClose}>
      {history.length === 0
        ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem 0' }}>No tracking history found.</p>
        : <div className="timeline">
            {history.map((h, i) => (
              <div key={h.id} className={`timeline-item ${i === history.length - 1 ? 'active' : 'completed'}`}>
                <div className="timeline-dot" style={{ fontSize: '1.1rem' }}>{icons[h.status] || '📍'}</div>
                <div className="timeline-content">
                  <div className="tl-status">{h.status?.replace(/_/g, ' ')}</div>
                  <div className="tl-location">{h.location}</div>
                  <div className="tl-time">{h.timestamp ? new Date(h.timestamp).toLocaleString('en-IN') : ''}</div>
                </div>
              </div>
            ))}
          </div>
      }
      <button className="btn btn-secondary btn-block" style={{ marginTop: '1rem' }} onClick={onClose}>Close</button>
    </Modal>
  );
}

function ResetPwModal({ name, onSave, onClose }) {
  const [pw, setPw] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async () => { setSaving(true); await onSave(pw); setSaving(false); };
  return (
    <Modal title={`Reset Password`} onClose={onClose}>
      <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: '1.25rem' }}>
        Set a new password for <strong>{name}</strong>. They will need to use this to log in.
      </p>
      <div className="form-group">
        <label>New Password</label>
        <input className="form-control" type="text" placeholder="Minimum 6 characters" value={pw} onChange={e => setPw(e.target.value)} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-primary" style={{ flex: 1 }} disabled={pw.length < 6 || saving} onClick={submit}>
          <FaKey /> {saving ? 'Resetting…' : 'Reset Password'}
        </button>
        <button className="btn btn-secondary" onClick={onClose}><FaTimes /> Cancel</button>
      </div>
    </Modal>
  );
}

function ConfirmModal({ label, onConfirm, onClose }) {
  return (
    <Modal title="Confirm Delete" onClose={onClose}>
      <div style={{ textAlign: 'center', padding: '1rem 0 1.5rem' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>⚠️</div>
        <p style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Are you sure?</p>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Permanently delete <strong>{label}</strong>. This cannot be undone.
        </p>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-danger" style={{ flex: 1 }} onClick={onConfirm}><FaTrash /> Delete</button>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}><FaTimes /> Cancel</button>
      </div>
    </Modal>
  );
}
