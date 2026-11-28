import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Camera, 
  Edit3, 
  Save, 
  X, 
  Truck, 
  ShieldCheck, 
  CheckCircle2, 
  Bike, 
  Car, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle,
  FileText,
  Plus,
  Trash2,
  Star
} from 'lucide-react';
import api from '../api/axios';

const VEHICLE_ICONS = { 
  Bike: <Bike size={18} />, 
  Car: <Car size={18} />, 
  Van: <Truck size={18} /> 
};

export default function Profile() {
  const { user, login } = useAuth();
  const fileRef = useRef();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [activeTab, setActiveTab] = useState('personal');

  // Password change state
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState(null);
  const [pwSaving, setPwSaving] = useState(false);
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });

  // Address Book state
  const [addresses, setAddresses] = useState([]);
  const [addrLoading, setAddrLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({ label: '', recipientName: '', recipientPhone: '', address: '', city: '', state: '', pincode: '', addressType: 'PICKUP', isDefault: false });
  const [addrMsg, setAddrMsg] = useState(null);

  useEffect(() => {
    api.get('/users/me').then(r => {
      setProfile(r.data);
      setForm(r.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeTab === 'address') {
      loadAddresses();
    }
  }, [activeTab]);

  const loadAddresses = async () => {
    setAddrLoading(true);
    try {
      const res = await api.get('/address-book/my-addresses');
      setAddresses(res.data || []);
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to load addresses';
      setAddrMsg({ type: 'error', text: errorMsg });
    } finally {
      setAddrLoading(false);
    }
  };

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSaveAddress = async () => {
    if (!addressForm.label || !addressForm.address || !addressForm.city || !addressForm.pincode) {
      setAddrMsg({ type: 'error', text: 'Please fill all required fields' });
      return;
    }
    try {
      await api.post('/address-book/save', addressForm);
      setAddressForm({ label: '', recipientName: '', recipientPhone: '', address: '', city: '', state: '', pincode: '', addressType: 'PICKUP', isDefault: false });
      setShowAddressForm(false);
      await loadAddresses();
      setAddrMsg({ type: 'success', text: 'Address saved successfully' });
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to save address';
      setAddrMsg({ type: 'error', text: errorMsg });
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await api.delete(`/address-book/${addressId}`);
      await loadAddresses();
      setAddrMsg({ type: 'success', text: 'Address deleted' });
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to delete address';
      setAddrMsg({ type: 'error', text: errorMsg });
    }
  };

  const handleAvatarChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setForm(f => ({ ...f, profilePicture: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await api.put('/users/me', form);
      setProfile(res.data.profile);
      setForm(res.data.profile);
      setEditing(false);
      setMsg({ type: 'success', text: 'Profile updated successfully.' });
      
      // Update auth context with new user data
      if (res.data.profile.name !== user.name) {
        login({ ...user, name: res.data.profile.name, token: localStorage.getItem('token') });
      }
      
      // Auto-refresh related pages by notifying listeners
      window.dispatchEvent(new CustomEvent('profileUpdated', { detail: res.data.profile }));
      
    } catch {
      setMsg({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => { setForm(profile); setEditing(false); setMsg(null); };

  const handlePwChange = async e => {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) {
      setPwMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (pwForm.newPw.length < 6) {
      setPwMsg({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }
    setPwSaving(true);
    setPwMsg(null);
    try {
      await api.put('/users/me/password', { currentPassword: pwForm.current, newPassword: pwForm.newPw });
      setPwMsg({ type: 'success', text: 'Password changed successfully.' });
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password.' });
    } finally {
      setPwSaving(false);
    }
  };

  if (loading) return <DashboardLayout><div className="spinner" style={{ margin: '4rem auto' }} /></DashboardLayout>;

  const isAgent = profile?.role === 'DELIVERY_AGENT';
  const avatarSrc = form.profilePicture || null;
  const initials = (profile?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const tabs = [
    { id: 'personal', label: 'Personal Information', icon: <User size={16} /> },
    { id: 'address', label: 'Saved Addresses', icon: <MapPin size={16} /> },
    ...(isAgent ? [{ id: 'agent', label: 'Fleet & Vehicle Details', icon: <Truck size={16} /> }] : []),
    { id: 'security', label: 'Security & Password', icon: <ShieldCheck size={16} /> },
  ];

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* HEADER PROFILE HERO CARD */}
        <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            {/* Avatar */}
            <div style={{ position: 'relative' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary-subtle)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.85rem', fontWeight: '800', border: '3px solid #FFFFFF', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                {avatarSrc ? <img src={avatarSrc} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
              </div>
              {editing && (
                <>
                  <button 
                    onClick={() => fileRef.current.click()} 
                    title="Change Avatar"
                    style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: 'var(--navy)', color: '#FFFFFF', border: '2px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <Camera size={14} />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatarChange} />
                </>
              )}
            </div>

            {/* Profile Info */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h1 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--navy)', margin: 0 }}>
                  {profile?.name}
                </h1>
                <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: 'var(--primary-subtle)', color: 'var(--primary)', fontWeight: '700' }}>
                  {profile?.role === 'DELIVERY_AGENT' ? 'Fleet Agent' : profile?.role === 'ADMIN' ? 'Platform Admin' : 'Customer'}
                </span>
              </div>
              <p style={{ color: '#64748B', fontSize: '0.875rem', margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Mail size={14} /> {profile?.email}
              </p>
            </div>
          </div>

          {/* Edit Button */}
          <div>
            {!editing ? (
              <button 
                onClick={() => setEditing(true)} 
                className="btn btn-secondary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px', padding: '0.65rem 1.25rem', fontWeight: '600' }}
              >
                <Edit3 size={16} /> Edit Profile
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={handleSave} 
                  disabled={saving} 
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px', padding: '0.65rem 1.25rem', fontWeight: '600' }}
                >
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  onClick={handleCancel} 
                  className="btn btn-ghost"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px', padding: '0.65rem 1rem' }}
                >
                  <X size={16} /> Cancel
                </button>
              </div>
            )}
          </div>

        </div>

        {/* FEEDBACK ALERT */}
        {msg && (
          <div style={{ padding: '0.85rem 1.25rem', borderRadius: '12px', background: msg.type === 'success' ? '#DCFCE7' : '#FEE2E2', border: `1px solid ${msg.type === 'success' ? '#86EFAC' : '#FCA5A5'}`, color: msg.type === 'success' ? '#166534' : '#B91C1C', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.75rem' }}>
            {msg.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{msg.text}</span>
          </div>
        )}

        {/* TABS SELECTOR WITH STICKY EDIT BUTTON */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {tabs.map(t => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    padding: '0.65rem 1.2rem',
                    borderRadius: '12px',
                    border: 'none',
                    background: active ? 'var(--navy)' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#64748B',
                    fontWeight: '700',
                    fontSize: '0.875rem',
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

          {/* Edit Button on Tabs Row */}
          <div>
            {!editing ? (
              <button 
                onClick={() => setEditing(true)} 
                className="btn btn-secondary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px', padding: '0.65rem 1.25rem', fontWeight: '600' }}
              >
                <Edit3 size={16} /> Edit
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                  onClick={handleSave} 
                  disabled={saving} 
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px', padding: '0.65rem 1.25rem', fontWeight: '600' }}
                >
                  <Save size={16} /> {saving ? 'Saving...' : 'Save'}
                </button>
                <button 
                  onClick={handleCancel} 
                  className="btn btn-ghost"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px', padding: '0.65rem 1rem' }}
                >
                  <X size={16} /> Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* TAB 1: PERSONAL INFO */}
        {activeTab === 'personal' && (
          <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>Personal Details</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Full Name</label>
                {editing ? (
                  <input name="name" className="form-control" value={form.name || ''} onChange={handleChange} />
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.name || 'Not set'}</div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Email Address (Account ID)</label>
                <div style={{ padding: '0.75rem', background: '#F1F5F9', borderRadius: '10px', fontSize: '0.925rem', color: '#64748B' }}>{form.email || '—'}</div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Primary Phone</label>
                {editing ? (
                  <input name="phone" className="form-control" value={form.phone || ''} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.phone || 'Not set'}</div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Alternate Phone</label>
                {editing ? (
                  <input name="alternatePhone" className="form-control" value={form.alternatePhone || ''} onChange={handleChange} placeholder="Optional" />
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.alternatePhone || 'Not set'}</div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Gender</label>
                {editing ? (
                  <select name="gender" className="form-control" value={form.gender || ''} onChange={handleChange}>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.gender || 'Not specified'}</div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Date of Birth</label>
                {editing ? (
                  <input type="date" name="dateOfBirth" className="form-control" value={form.dateOfBirth || ''} onChange={handleChange} />
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.dateOfBirth || 'Not specified'}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ADDRESS BOOK */}
        {activeTab === 'address' && (
          <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--navy)', margin: 0 }}>Saved Delivery Addresses</h3>
              <button 
                onClick={() => setShowAddressForm(!showAddressForm)} 
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: '10px', padding: '0.65rem 1rem', fontWeight: '600', fontSize: '0.875rem' }}
              >
                <Plus size={16} /> Add New Address
              </button>
            </div>

            {addrMsg && (
              <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', background: addrMsg.type === 'success' ? '#DCFCE7' : '#FEE2E2', border: `1px solid ${addrMsg.type === 'success' ? '#86EFAC' : '#FCA5A5'}`, color: addrMsg.type === 'success' ? '#166534' : '#B91C1C', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                {addrMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{addrMsg.text}</span>
              </div>
            )}

            {/* Add Address Form */}
            {showAddressForm && (
              <div style={{ background: '#F8FAFC', borderRadius: '15px', padding: '1.5rem', border: '1px solid #E2E8F0', marginBottom: '1.75rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1rem' }}>Add New Address</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Address Label *</label>
                    <input type="text" placeholder="e.g. Home, Office" className="form-control" value={addressForm.label} onChange={e => setAddressForm({ ...addressForm, label: e.target.value })} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Type</label>
                    <select className="form-control" value={addressForm.addressType} onChange={e => setAddressForm({ ...addressForm, addressType: e.target.value })}>
                      <option value="PICKUP">Pickup</option>
                      <option value="DELIVERY">Delivery</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Recipient Name</label>
                    <input type="text" placeholder="Contact person" className="form-control" value={addressForm.recipientName} onChange={e => setAddressForm({ ...addressForm, recipientName: e.target.value })} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Phone</label>
                    <input type="text" placeholder="+91 9876543210" className="form-control" value={addressForm.recipientPhone} onChange={e => setAddressForm({ ...addressForm, recipientPhone: e.target.value })} />
                  </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Street Address *</label>
                  <textarea rows={2} placeholder="House/Flat No., Street, Landmark..." className="form-control" value={addressForm.address} onChange={e => setAddressForm({ ...addressForm, address: e.target.value })} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>City *</label>
                    <input type="text" placeholder="e.g. Pune" className="form-control" value={addressForm.city} onChange={e => setAddressForm({ ...addressForm, city: e.target.value })} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>State</label>
                    <input type="text" placeholder="e.g. Maharashtra" className="form-control" value={addressForm.state} onChange={e => setAddressForm({ ...addressForm, state: e.target.value })} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Pincode *</label>
                    <input type="text" placeholder="6-digit PIN" className="form-control" value={addressForm.pincode} onChange={e => setAddressForm({ ...addressForm, pincode: e.target.value })} />
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={addressForm.isDefault} onChange={e => setAddressForm({ ...addressForm, isDefault: e.target.checked })} style={{ accentColor: 'var(--primary)' }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--navy)' }}>Set as default address</span>
                </label>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={handleSaveAddress} className="btn btn-primary" style={{ flex: 1, borderRadius: '10px', fontWeight: '700' }}>Save Address</button>
                  <button onClick={() => setShowAddressForm(false)} className="btn btn-ghost" style={{ padding: '0.65rem 1.5rem', borderRadius: '10px', fontWeight: '700' }}>Cancel</button>
                </div>
              </div>
            )}

            {/* Addresses List */}
            {addrLoading ? (
              <div className="spinner" style={{ margin: '2rem auto' }} />
            ) : addresses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', background: '#F8FAFC', borderRadius: '15px' }}>
                <MapPin size={40} style={{ color: '#94A3B8', marginBottom: '0.75rem' }} />
                <p style={{ color: '#64748B', fontSize: '0.925rem', margin: 0 }}>No saved addresses. Add one now!</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
                {addresses.map(addr => (
                  <div key={addr.addressId} style={{ background: '#F8FAFC', borderRadius: '15px', padding: '1.5rem', border: '1px solid #E2E8F0', position: 'relative' }}>
                    {addr.isDefault && (
                      <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', background: '#DCFCE7', color: '#166534', padding: '3px 8px', borderRadius: '8px', fontWeight: '700' }}>
                        <Star size={12} fill="currentColor" /> Default
                      </div>
                    )}

                    <h4 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>{addr.label}</h4>
                    <div style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '0.75rem' }}>
                      <div style={{ fontWeight: '600', color: 'var(--navy)', marginBottom: '0.25rem' }}>{addr.recipientName}</div>
                      <div>{addr.address}</div>
                      <div>{addr.city}, {addr.state} {addr.pincode}</div>
                      {addr.recipientPhone && <div>{addr.recipientPhone}</div>}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <span style={{ fontSize: '0.7rem', background: addr.addressType === 'PICKUP' ? '#DCFCE7' : '#E0E7FF', color: addr.addressType === 'PICKUP' ? '#166534' : '#3730A3', padding: '2px 6px', borderRadius: '6px', fontWeight: '600' }}>
                        {addr.addressType}
                      </span>
                      <button onClick={() => handleDeleteAddress(addr.addressId)} style={{ marginLeft: 'auto', background: '#FEE2E2', border: 'none', color: '#B91C1C', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', fontWeight: '600' }}>
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AGENT FLEET DETAILS */}
        {activeTab === 'agent' && isAgent && (
          <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>Fleet & Vehicle Specifications</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Vehicle Type</label>
                {editing ? (
                  <select name="vehicleType" className="form-control" value={form.vehicleType || ''} onChange={handleChange}>
                    <option value="Bike">Bike / Two-Wheeler</option>
                    <option value="Car">Car</option>
                    <option value="Van">Van / Truck</option>
                  </select>
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.vehicleType || 'Not specified'}</div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Vehicle Registration Number</label>
                {editing ? (
                  <input name="vehicleNumber" className="form-control" value={form.vehicleNumber || ''} onChange={handleChange} placeholder="MH12AB1234" />
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.vehicleNumber || 'Not specified'}</div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Driver License Number</label>
                {editing ? (
                  <input name="licenseNumber" className="form-control" value={form.licenseNumber || ''} onChange={handleChange} placeholder="DL-XXXXX" />
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.licenseNumber || 'Not specified'}</div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Designated Service Hub</label>
                {editing ? (
                  <input name="agentZone" className="form-control" value={form.agentZone || ''} onChange={handleChange} placeholder="e.g. Pune City Core" />
                ) : (
                  <div style={{ padding: '0.75rem', background: '#F8FAFC', borderRadius: '10px', fontSize: '0.925rem', color: 'var(--navy)' }}>{form.agentZone || 'General intra-city'}</div>
                )}
              </div>
            </div>

            <div style={{ padding: '1rem 1.25rem', background: '#DCFCE7', borderRadius: '12px', border: '1px solid #86EFAC', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#166534' }}>
              <CheckCircle2 size={20} />
              <div>
                <div style={{ fontWeight: '700', fontSize: '0.925rem' }}>Active Fleet Status</div>
                <div style={{ fontSize: '0.8rem' }}>Ready to accept dispatched delivery assignments in your zone.</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SECURITY */}
        {activeTab === 'security' && (
          <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>Change Account Password</h3>
            <p style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '1.75rem' }}>Ensure your account uses a secure password with at least 6 characters.</p>

            {pwMsg && (
              <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', background: pwMsg.type === 'success' ? '#DCFCE7' : '#FEE2E2', border: `1px solid ${pwMsg.type === 'success' ? '#86EFAC' : '#FCA5A5'}`, color: pwMsg.type === 'success' ? '#166534' : '#B91C1C', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                {pwMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{pwMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePwChange} style={{ maxWidth: '440px', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Current Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw.current ? 'text' : 'password'}
                    required
                    value={pwForm.current}
                    onChange={e => setPwForm({ ...pwForm, current: e.target.value })}
                    className="form-control"
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw({ ...showPw, current: !showPw.current })}
                    style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
                  >
                    {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw.newPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={pwForm.newPw}
                    onChange={e => setPwForm({ ...pwForm, newPw: e.target.value })}
                    className="form-control"
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw({ ...showPw, newPw: !showPw.newPw })}
                    style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
                  >
                    {showPw.newPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw.confirm ? 'text' : 'password'}
                    required
                    value={pwForm.confirm}
                    onChange={e => setPwForm({ ...pwForm, confirm: e.target.value })}
                    className="form-control"
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw({ ...showPw, confirm: !showPw.confirm })}
                    style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
                  >
                    {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={pwSaving}
                className="btn btn-primary"
                style={{ padding: '0.8rem', borderRadius: '10px', fontWeight: '700', marginTop: '0.5rem' }}
              >
                {pwSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
