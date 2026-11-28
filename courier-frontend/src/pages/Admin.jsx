import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { AdminRatingsTab } from '../components/AdminRatingsTab';
import { AdminCouponsTab } from '../components/AdminCouponsTab';
import { 
  ShieldCheck, 
  Package, 
  Truck, 
  CheckCircle2, 
  Search, 
  Users, 
  BarChart3, 
  Trash2, 
  Edit3, 
  Key, 
  Save, 
  X, 
  Eye, 
  MapPin, 
  IndianRupee, 
  ClipboardList, 
  AlertCircle, 
  Check, 
  UserPlus, 
  Filter, 
  History, 
  RefreshCw, 
  Sparkles,
  Bike,
  Car,
  ChevronRight,
  Star,
  Plus
} from 'lucide-react';

const STATUSES = ['BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const ROLES = ['CUSTOMER', 'DELIVERY_AGENT', 'ADMIN'];
const ROLE_COLORS = { CUSTOMER: 'var(--primary)', DELIVERY_AGENT: '#0284C7', ADMIN: '#D97706' };
const STATUS_COLORS = {
  BOOKED: '#94A3B8', 
  PICKED_UP: '#D97706', 
  IN_TRANSIT: '#0284C7',
  OUT_FOR_DELIVERY: 'var(--primary)', 
  DELIVERED: '#16A34A',
  FAILED_ATTEMPT: '#DC2626',
  RESCHEDULED: '#8B5CF6'
};

export default function Admin() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [couriers, setCouriers] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingCouriers, setLoadingCouriers] = useState(true);
  const [loadingRatings, setLoadingRatings] = useState(false);
  const [loadingCoupons, setLoadingCoupons] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Modals
  const [statusModal, setStatusModal] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [userModal, setUserModal] = useState(null);
  const [historyModal, setHistoryModal] = useState(null);
  const [pwModal, setPwModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [couponModal, setCouponModal] = useState(null);

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [courierSearch, setCourierSearch] = useState('');
  const [courierStatusFilter, setCourierStatusFilter] = useState('ALL');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = async () => {
    setError(null);
    setLoadingStats(true);
    try {
      const [statsRes, analyticsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAnalytics(),
      ]);
      setStats(statsRes.data);
      setAnalytics(analyticsRes.data);
    } catch {
      setError('Failed to load dashboard data. Please verify administrator permissions.');
    } finally {
      setLoadingStats(false);
    }

    setLoadingUsers(true);
    try {
      const { data } = await adminAPI.getUsers();
      setUsers(data);
    } catch (_) {}
    finally { setLoadingUsers(false); }

    setLoadingCouriers(true);
    try {
      const { data } = await adminAPI.getCouriers();
      setCouriers(data);
    } catch (_) {}
    finally { setLoadingCouriers(false); }

    // Load ratings
    setLoadingRatings(true);
    try {
      const response = await fetch('http://localhost:8080/api/ratings/all', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setRatings(Array.isArray(data) ? data : []);
    } catch (_) { setRatings([]); }
    finally { setLoadingRatings(false); }

    // Load coupons
    setLoadingCoupons(true);
    try {
      const response = await fetch('http://localhost:8080/api/coupons/all', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setCoupons(Array.isArray(data) ? data : []);
    } catch (_) { setCoupons([]); }
    finally { setLoadingCoupons(false); }
  };

  useEffect(() => { loadAll(); }, []);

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
      showToast('Delivery agent assigned successfully');
      const { data } = await adminAPI.getCouriers();
      setCouriers(data);
    } catch (e) { showToast(e.response?.data?.message || 'Assignment failed', 'error'); }
  };

  const handleSmartAutoAssign = async (trackingId) => {
    try {
      const res = await adminAPI.smartAutoAssign(trackingId);
      setAssignModal(null);
      showToast(`Smart assigned to ${res.data.name} (${res.data.matchScore}% Match Score)`);
      const { data } = await adminAPI.getCouriers();
      setCouriers(data);
    } catch (e) {
      showToast(e.response?.data?.message || 'Smart auto-assignment failed', 'error');
    }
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
      showToast(`Record deleted successfully`);
      loadAll();
    } catch (_) { showToast('Delete failed', 'error'); }
  };

  const handleCreateCoupon = async (couponData) => {
    try {
      const response = await fetch('http://localhost:8080/api/coupons/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(couponData)
      });
      
      const responseText = await response.text();
      
      if (response.ok) {
        showToast('Coupon created successfully');
        // Immediately reload coupons
        setLoadingCoupons(true);
        try {
          const couponResponse = await fetch('http://localhost:8080/api/coupons/all', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
          });
          const couponData = await couponResponse.json();
          setCoupons(Array.isArray(couponData) ? couponData : []);
        } catch (e) {
          console.error('Error loading coupons:', e);
        }
        setLoadingCoupons(false);
      } else {
        console.error('Coupon creation failed:', response.status, responseText);
        showToast(`Failed to create coupon (${response.status})`, 'error');
      }
    } catch (err) {
      console.error('Coupon creation error:', err);
      showToast('Error creating coupon: ' + err.message, 'error');
    }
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
    { id: 'overview', label: 'Platform Overview', icon: <BarChart3 size={16} /> },
    { id: 'couriers', label: `Shipment Dispatches (${couriers.length})`, icon: <Package size={16} /> },
    { id: 'users', label: `Users & Fleet (${users.length})`, icon: <Users size={16} /> },
    { id: 'ratings', label: `Customer Ratings (${ratings.length})`, icon: <Star size={16} /> },
    { id: 'coupons', label: `Promo Codes (${coupons.length})`, icon: <Sparkles size={16} /> },
  ];

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'var(--navy)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={20} />
              </div>
              <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)', margin: 0 }}>
                Operations Console
              </h1>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Platform analytics, smart driver auto-dispatching, and order management.
            </p>
          </div>

          <button onClick={loadAll} className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px' }}>
            <RefreshCw size={15} /> Refresh Data
          </button>
        </div>

        {/* FEEDBACK TOAST */}
        {toast && (
          <div style={{ padding: '0.85rem 1.25rem', borderRadius: '12px', background: toast.type === 'success' ? '#DCFCE7' : '#FEE2E2', border: `1px solid ${toast.type === 'success' ? '#86EFAC' : '#FCA5A5'}`, color: toast.type === 'success' ? '#166534' : '#B91C1C', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* ERROR BANNER */}
        {error && (
          <div style={{ padding: '0.85rem 1.25rem', borderRadius: '12px', background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#B91C1C', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* TABS SELECTOR */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          {tabs.map(t => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  padding: '0.75rem 1.4rem',
                  borderRadius: '12px',
                  border: 'none',
                  background: active ? 'var(--navy)' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#64748B',
                  fontWeight: '700',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all 0.15s ease'
                }}
              >
                {t.icon}
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <OverviewTab
            stats={stats}
            analytics={analytics}
            loading={loadingStats}
            couriers={couriers}
          />
        )}

        {/* TAB 2: COURIERS */}
        {tab === 'couriers' && (
          <CouriersTab
            couriers={filteredCouriers}
            loading={loadingCouriers}
            search={courierSearch}
            onSearch={setCourierSearch}
            statusFilter={courierStatusFilter}
            onStatusFilter={setCourierStatusFilter}
            onUpdateStatus={c => setStatusModal({ trackingId: c.trackingId, status: c.status })}
            onAssign={c => setAssignModal({ trackingId: c.trackingId, currentAgent: c.assignedAgent })}
            onHistory={c => openHistory(c.trackingId)}
            onDelete={c => setDeleteConfirm({ type: 'courier', id: c.trackingId, label: c.trackingId })}
          />
        )}

        {/* TAB 3: USERS */}
        {tab === 'users' && (
          <UsersTab
            users={filteredUsers}
            loading={loadingUsers}
            search={userSearch}
            onSearch={setUserSearch}
            roleFilter={userRoleFilter}
            onRoleFilter={setUserRoleFilter}
            onEdit={u => setUserModal({ ...u })}
            onDelete={u => setDeleteConfirm({ type: 'user', id: u.userId, label: u.name })}
            onResetPw={u => setPwModal({ userId: u.userId, name: u.name })}
          />
        )}

        {/* TAB 4: RATINGS */}
        {tab === 'ratings' && (
          <AdminRatingsTab ratings={ratings} loading={loadingRatings} />
        )}

        {/* TAB 5: COUPONS */}
        {tab === 'coupons' && (
          <AdminCouponsTab coupons={coupons} loading={loadingCoupons} onCreateCoupon={handleCreateCoupon} />
        )}

        {/* MODALS */}
        {statusModal && (
          <StatusModal
            trackingId={statusModal.trackingId}
            currentStatus={statusModal.status}
            onSave={handleStatusUpdate}
            onClose={() => setStatusModal(null)}
          />
        )}

        {assignModal && (
          <AssignModal
            trackingId={assignModal.trackingId}
            agents={agents}
            currentAgent={assignModal.currentAgent}
            onSave={handleAssignAgent}
            onSmartAssign={handleSmartAutoAssign}
            onClose={() => setAssignModal(null)}
          />
        )}

        {userModal && (
          <UserEditModal
            user={userModal}
            onSave={handleUserSave}
            onClose={() => setUserModal(null)}
          />
        )}

        {historyModal && (
          <HistoryModal
            trackingId={historyModal.trackingId}
            history={historyModal.history}
            onClose={() => setHistoryModal(null)}
          />
        )}

        {pwModal && (
          <ResetPwModal
            name={pwModal.name}
            onSave={pw => handleResetPw(pwModal.userId, pw)}
            onClose={() => setPwModal(null)}
          />
        )}

        {deleteConfirm && (
          <ConfirmModal
            label={deleteConfirm.label}
            onConfirm={handleDelete}
            onClose={() => setDeleteConfirm(null)}
          />
        )}

      </div>
    </DashboardLayout>
  );
}

// ── OVERVIEW TAB ─────────────────────────────────────────────────────────────
function OverviewTab({ stats, analytics, loading, couriers }) {
  if (loading) return <div className="spinner" style={{ margin: '4rem auto' }} />;
  if (!stats) return null;

  const statCards = [
    { label: 'Total Customers', value: stats.totalUsers, icon: <Users size={22} />, color: 'var(--primary)', bg: 'var(--primary-subtle)' },
    { label: 'Active Fleet Drivers', value: stats.totalAgents, icon: <Truck size={22} />, color: '#0284C7', bg: '#E0F2FE' },
    { label: 'Total Shipments', value: stats.totalCouriers, icon: <Package size={22} />, color: '#8B5CF6', bg: '#EDE9FE' },
    { label: 'In Transit Now', value: stats.active, icon: <Truck size={22} />, color: '#D97706', bg: '#FEF3C7' },
    { label: 'Delivered Packages', value: stats.delivered, icon: <CheckCircle2 size={22} />, color: '#16A34A', bg: '#DCFCE7' },
    { label: 'Gross Revenue', value: `₹${Number(stats.revenue || 0).toLocaleString('en-IN')}`, icon: <IndianRupee size={22} />, color: 'var(--navy)', bg: '#F1F5F9' },
  ];

  const recent = [...couriers].reverse().slice(0, 6);

  return (
    <div>
      {/* Metric Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        {statCards.map((s) => (
          <div
            key={s.label}
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              padding: '1.4rem',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ width: 48, height: 48, borderRadius: '12px', background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: '1.45rem', fontWeight: '800', color: 'var(--navy)', lineHeight: '1.1' }}>
                {s.value}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '500', marginTop: '3px' }}>
                {s.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.75rem', marginBottom: '2.5rem' }}>
        
        {/* Status Breakdown Bar Chart */}
        {analytics?.statusBreakdown && Object.keys(analytics.statusBreakdown).length > 0 && (
          <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.25rem' }}>
              Dispatch Status Pipeline
            </h3>
            {Object.entries(analytics.statusBreakdown).map(([key, val]) => {
              const total = Object.values(analytics.statusBreakdown).reduce((a, b) => a + b, 0);
              const pct = total > 0 ? Math.round((val / total) * 100) : 0;
              const color = STATUS_COLORS[key] || '#94A3B8';
              return (
                <div key={key} style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '600', color: 'var(--navy)' }}>{key.replace(/_/g, ' ')}</span>
                    <span style={{ color: '#64748B' }}>{val} <span style={{ color: '#94A3B8' }}>({pct}%)</span></span>
                  </div>
                  <div style={{ height: 8, background: '#F1F5F9', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 4, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Revenue by Month Bar Chart */}
        {analytics?.revenueByMonth && (
          <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.25rem' }}>
              Monthly Revenue Performance
            </h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', height: 160, paddingTop: '1.5rem' }}>
              {Object.entries(analytics.revenueByMonth).map(([month, rev]) => {
                const max = Math.max(...Object.values(analytics.revenueByMonth), 1);
                const h = Math.max((rev / max) * 100, rev > 0 ? 12 : 6);
                return (
                  <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748B', whiteSpace: 'nowrap', fontWeight: '600' }}>
                      {rev > 0 ? `₹${Math.round(rev)}` : '—'}
                    </div>
                    <div style={{
                      width: '100%',
                      background: rev > 0 ? 'var(--primary)' : '#E2E8F0',
                      borderRadius: '6px 6px 0 0',
                      height: `${h}px`,
                      transition: 'height 0.4s ease'
                    }} />
                    <div style={{ fontSize: '0.72rem', color: '#94A3B8', textAlign: 'center' }}>
                      {month.split(' ')[0]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Top Destinations */}
        {analytics?.topDestinations && Object.keys(analytics.topDestinations).length > 0 && (
          <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.25rem' }}>
              Highest Volume Drop Locations
            </h3>
            {Object.entries(analytics.topDestinations).map(([dest, count], i) => {
              const max = Math.max(...Object.values(analytics.topDestinations), 1);
              return (
                <div key={dest} style={{ marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.8rem', color: '#94A3B8', width: 20, textAlign: 'right', fontWeight: '700' }}>{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '3px' }}>
                      <span style={{ fontWeight: '600', color: 'var(--navy)' }}>{dest}</span>
                      <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{count}</span>
                    </div>
                    <div style={{ height: 6, background: '#F1F5F9', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(count / max) * 100}%`, background: 'var(--navy)', borderRadius: 3 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Recent Orders List */}
        {recent.length > 0 && (
          <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.25rem' }}>
              Recent Order Dispatches
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recent.map(c => (
                <div key={c.courierId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.65rem' }}>
                  <div>
                    <div style={{ fontFamily: 'monospace', fontWeight: '700', color: 'var(--primary)', fontSize: '0.85rem' }}>
                      {c.trackingId}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                      {c.sender?.name || 'Customer'} → {c.receiverName}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <StatusBadge status={c.status} />
                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--navy)', marginTop: '2px' }}>₹{c.price}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ── COURIERS TAB ─────────────────────────────────────────────────────────────
function CouriersTab({ couriers, loading, search, onSearch, statusFilter, onStatusFilter, onUpdateStatus, onAssign, onHistory, onDelete }) {
  return (
    <div>
      {/* Search and Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', width: '100%', maxWidth: '360px' }}>
          <Search size={16} style={{ color: '#94A3B8', marginRight: '0.5rem' }} />
          <input
            placeholder="Search tracking ID, recipient, route..."
            value={search}
            onChange={e => onSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', fontSize: '0.875rem', width: '100%', color: 'var(--navy)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Filter size={15} style={{ color: '#64748B' }} />
          <select
            className="form-control"
            style={{ width: '190px', borderRadius: '10px' }}
            value={statusFilter}
            onChange={e => onStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div className="spinner" style={{ width: 36, height: 36, margin: '0 auto' }} />
          </div>
        ) : couriers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#64748B' }}>No shipment records found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Tracking ID</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Receiver</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Destination</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Fare</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Payment</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Assigned Agent</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Status</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[...couriers].reverse().map(c => (
                  <tr key={c.courierId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '0.9rem 1rem', fontFamily: 'monospace', fontWeight: '700', color: 'var(--primary)' }}>
                      {c.trackingId}
                    </td>
                    <td style={{ padding: '0.9rem 1rem', fontWeight: '600', color: 'var(--navy)' }}>
                      {c.receiverName}
                    </td>
                    <td style={{ padding: '0.9rem 1rem', color: '#64748B', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.destination}
                    </td>
                    <td style={{ padding: '0.9rem 1rem', fontWeight: '700', color: 'var(--navy)' }}>
                      ₹{c.price}
                    </td>
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontWeight: '700',
                        background: c.paymentStatus === 'PAID' ? '#DCFCE7' : c.paymentStatus === 'FAILED' ? '#FEE2E2' : '#FEF3C7',
                        color: c.paymentStatus === 'PAID' ? '#166534' : c.paymentStatus === 'FAILED' ? '#B91C1C' : '#92400E'
                      }}>
                        {c.paymentStatus || 'PENDING'}
                      </span>
                    </td>
                    <td style={{ padding: '0.9rem 1rem', fontSize: '0.85rem' }}>
                      {c.assignedAgent?.name ? (
                        <span style={{ color: '#0284C7', fontWeight: '600' }}>{c.assignedAgent.name}</span>
                      ) : (
                        <span style={{ color: '#94A3B8' }}>Unassigned</span>
                      )}
                    </td>
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <StatusBadge status={c.status} />
                    </td>
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="btn btn-secondary btn-sm" title="Update status" onClick={() => onUpdateStatus(c)} style={{ padding: '4px 8px' }}>
                          <Edit3 size={14} />
                        </button>
                        <button className="btn btn-secondary btn-sm" title="Smart Assign Agent" onClick={() => onAssign(c)} style={{ padding: '4px 8px' }}>
                          <UserPlus size={14} />
                        </button>
                        <button className="btn btn-secondary btn-sm" title="View Checkpoints" onClick={() => onHistory(c)} style={{ padding: '4px 8px' }}>
                          <History size={14} />
                        </button>
                        <Link to={`/track?id=${c.trackingId}`} className="btn btn-secondary btn-sm" title="Live Track" style={{ padding: '4px 8px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                          <Eye size={14} />
                        </Link>
                        <button className="btn btn-ghost btn-sm" title="Delete" onClick={() => onDelete(c)} style={{ padding: '4px 8px', color: '#EF4444' }}>
                          <Trash2 size={14} />
                        </button>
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

// ── USERS TAB ────────────────────────────────────────────────────────────────
function UsersTab({ users, loading, search, onSearch, roleFilter, onRoleFilter, onEdit, onDelete, onResetPw }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', width: '100%', maxWidth: '360px' }}>
          <Search size={16} style={{ color: '#94A3B8', marginRight: '0.5rem' }} />
          <input
            placeholder="Search users by name, email, phone..."
            value={search}
            onChange={e => onSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', fontSize: '0.875rem', width: '100%', color: 'var(--navy)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Filter size={15} style={{ color: '#64748B' }} />
          <select
            className="form-control"
            style={{ width: '170px', borderRadius: '10px' }}
            value={roleFilter}
            onChange={e => onRoleFilter(e.target.value)}
          >
            <option value="ALL">All Roles</option>
            {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
          </select>
        </div>
      </div>

      <div style={{ background: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div className="spinner" style={{ width: 36, height: 36, margin: '0 auto' }} />
          </div>
        ) : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#64748B' }}>No users found.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Name</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Email</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Phone</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Role</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>City</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.userId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '0.9rem 1rem', fontWeight: '600', color: 'var(--navy)' }}>
                      {u.name}
                    </td>
                    <td style={{ padding: '0.9rem 1rem', color: '#64748B', fontSize: '0.85rem' }}>
                      {u.email}
                    </td>
                    <td style={{ padding: '0.9rem 1rem', fontSize: '0.85rem' }}>
                      {u.phone || '—'}
                    </td>
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontWeight: '700',
                        background: u.role === 'ADMIN' ? '#FEF3C7' : u.role === 'DELIVERY_AGENT' ? '#E0F2FE' : 'var(--primary-subtle)',
                        color: u.role === 'ADMIN' ? '#92400E' : u.role === 'DELIVERY_AGENT' ? '#0369A1' : 'var(--primary)'
                      }}>
                        {u.role?.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '0.9rem 1rem', color: '#64748B', fontSize: '0.85rem' }}>
                      {u.city || '—'}
                    </td>
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="btn btn-secondary btn-sm" title="Edit User" onClick={() => onEdit(u)} style={{ padding: '4px 8px' }}>
                          <Edit3 size={14} />
                        </button>
                        <button className="btn btn-secondary btn-sm" title="Reset Password" onClick={() => onResetPw(u)} style={{ padding: '4px 8px' }}>
                          <Key size={14} />
                        </button>
                        <button className="btn btn-ghost btn-sm" title="Delete User" onClick={() => onDelete(u)} style={{ padding: '4px 8px', color: '#EF4444' }}>
                          <Trash2 size={14} />
                        </button>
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

// ── MODALS ────────────────────────────────────────────────────────────────────
function ModalWrapper({ title, onClose, children, wide }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: wide ? 580 : 440, width: '90%', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--navy)', margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}><X size={18} /></button>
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
    <ModalWrapper title="Update Delivery Status" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Tracking ID</label>
          <input className="form-control" value={trackingId} readOnly style={{ background: '#F8FAFC' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>New Status</label>
          <select className="form-control" value={status} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Location Checkpoint Note</label>
          <input className="form-control" placeholder="e.g. Pune Regional Sorting Hub" value={location} onChange={e => setLocation(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit} disabled={saving}>
            {saving ? 'Updating...' : 'Save New Status'}
          </button>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </ModalWrapper>
  );
}

function AssignModal({ trackingId, agents, currentAgent, onSave, onSmartAssign, onClose }) {
  const [agentId, setAgentId] = useState(currentAgent?.userId?.toString() || '');
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autoAssigning, setAutoAssigning] = useState(false);

  useEffect(() => {
    adminAPI.getSmartRecommendations(trackingId)
      .then(res => setRecommendations(res.data || []))
      .catch(() => setRecommendations([]))
      .finally(() => setLoadingRecs(false));
  }, [trackingId]);

  const submit = async () => {
    setSaving(true);
    await onSave(trackingId, agentId);
    setSaving(false);
  };

  const handleAuto = async () => {
    setAutoAssigning(true);
    await onSmartAssign(trackingId);
    setAutoAssigning(false);
  };

  return (
    <ModalWrapper title="Smart Courier Dispatch" onClose={onClose} wide>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', background: '#F8FAFC', padding: '0.75rem 1rem', borderRadius: '12px' }}>
        <div>
          <span style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: '700' }}>Parcel: </span>
          <span style={{ fontFamily: 'monospace', fontWeight: '800', color: 'var(--primary)' }}>{trackingId}</span>
        </div>
        <button
          onClick={handleAuto}
          disabled={autoAssigning || loadingRecs || recommendations.length === 0}
          className="btn btn-primary btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '8px' }}
        >
          <Sparkles size={14} /> {autoAssigning ? 'Assigning...' : '✨ Auto-Assign Best Match'}
        </button>
      </div>

      {/* Ranked Driver Matches */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>
          Driver Match Scores (Distance & Workload Engine)
        </div>
        {loadingRecs ? (
          <div style={{ padding: '1rem', textAlign: 'center', color: '#94A3B8', fontSize: '0.85rem' }}>Calculating nearest driver scores...</div>
        ) : recommendations.length === 0 ? (
          <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.85rem', color: '#64748B' }}>No active agents in system.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
            {recommendations.map(r => (
              <div
                key={r.userId}
                onClick={() => setAgentId(r.userId.toString())}
                style={{
                  padding: '0.75rem',
                  borderRadius: '10px',
                  border: agentId === r.userId.toString() ? '2px solid var(--primary)' : '1px solid #E2E8F0',
                  background: agentId === r.userId.toString() ? 'var(--primary-subtle)' : '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.875rem', color: 'var(--navy)' }}>{r.name}</strong>
                    <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '10px', background: r.matchScore >= 80 ? '#DCFCE7' : '#FEF3C7', color: r.matchScore >= 80 ? '#166534' : '#92400E', fontWeight: '700' }}>
                      {r.matchScore}% Match
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '2px' }}>
                    {r.matchReason}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setAgentId(r.userId.toString()); }}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                >
                  {agentId === r.userId.toString() ? 'Selected' : 'Pick'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Direct Driver Selection</label>
        <select className="form-control" value={agentId} onChange={e => setAgentId(e.target.value)}>
          <option value="">— Select from full fleet —</option>
          {agents.map(a => (
            <option key={a.userId} value={a.userId}>
              {a.name} {a.agentZone ? `· ${a.agentZone}` : ''} {a.vehicleType ? `(${a.vehicleType})` : ''}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-primary" style={{ flex: 1 }} disabled={!agentId || saving} onClick={submit}>
          {saving ? 'Assigning...' : 'Confirm Assignment'}
        </button>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </ModalWrapper>
  );
}

function UserEditModal({ user, onSave, onClose }) {
  const [form, setForm] = useState({ ...user });
  const [saving, setSaving] = useState(false);
  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const submit = async () => { setSaving(true); await onSave(form.userId, form); setSaving(false); };
  return (
    <ModalWrapper title="Edit User Account" onClose={onClose} wide>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div><label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Name</label><input name="name" className="form-control" value={form.name || ''} onChange={ch} /></div>
          <div><label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Phone</label><input name="phone" className="form-control" value={form.phone || ''} onChange={ch} /></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div><label style={{ fontSize: '0.8rem', fontWeight: '600' }}>City</label><input name="city" className="form-control" value={form.city || ''} onChange={ch} /></div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Role</label>
            <select name="role" className="form-control" value={form.role || ''} onChange={ch}>
              {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button className="btn btn-primary" style={{ flex: 1 }} onClick={submit} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </ModalWrapper>
  );
}

function HistoryModal({ trackingId, history, onClose }) {
  return (
    <ModalWrapper title={`Audit Log · ${trackingId}`} onClose={onClose}>
      {history.length === 0 ? (
        <p style={{ color: '#94A3B8', textAlign: 'center', padding: '1.5rem 0' }}>No checkpoint records logged.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: '2px solid #E2E8F0', paddingLeft: '1.25rem', margin: '0.5rem 0 1.5rem 0.5rem' }}>
          {history.map(h => (
            <div key={h.id}>
              <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)' }}>{h.status?.replace(/_/g, ' ')}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748B' }}>{h.location}</div>
              <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>{h.timestamp ? new Date(h.timestamp).toLocaleString('en-IN') : ''}</div>
            </div>
          ))}
        </div>
      )}
      <button className="btn btn-secondary" style={{ width: '100%' }} onClick={onClose}>Close Log</button>
    </ModalWrapper>
  );
}

function ResetPwModal({ name, onSave, onClose }) {
  const [pw, setPw] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async () => { setSaving(true); await onSave(pw); setSaving(false); };
  return (
    <ModalWrapper title="Reset User Password" onClose={onClose}>
      <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
        Enter a new password for account <strong>{name}</strong>:
      </p>
      <div style={{ marginBottom: '1.25rem' }}>
        <input className="form-control" type="text" placeholder="Minimum 6 characters" value={pw} onChange={e => setPw(e.target.value)} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-primary" style={{ flex: 1 }} disabled={pw.length < 6 || saving} onClick={submit}>
          {saving ? 'Resetting...' : 'Set Password'}
        </button>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </ModalWrapper>
  );
}

function ConfirmModal({ label, onConfirm, onClose }) {
  return (
    <ModalWrapper title="Confirm Action" onClose={onClose}>
      <div style={{ textAlign: 'center', padding: '1rem 0 1.5rem' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
          <AlertCircle size={30} />
        </div>
        <p style={{ fontWeight: '700', color: 'var(--navy)', marginBottom: '0.4rem' }}>Are you sure?</p>
        <p style={{ color: '#64748B', fontSize: '0.875rem' }}>
          Permanently delete record <strong>{label}</strong>. This action cannot be reversed.
        </p>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-primary" style={{ flex: 1, background: '#DC2626' }} onClick={onConfirm}>Confirm Delete</button>
        <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
      </div>
    </ModalWrapper>
  );
}
