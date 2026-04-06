import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import {
  FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendarAlt,
  FaVenusMars, FaCamera, FaEdit, FaSave, FaTimes, FaTruck,
  FaIdCard, FaShieldAlt, FaCheckCircle, FaMotorcycle, FaCar,
  FaBicycle, FaLock, FaEye, FaEyeSlash
} from 'react-icons/fa';
import api from '../api/axios';

const VEHICLE_ICONS = { Bike: <FaMotorcycle />, Car: <FaCar />, Bicycle: <FaBicycle />, Van: <FaTruck /> };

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

  useEffect(() => {
    api.get('/users/me').then(r => {
      setProfile(r.data);
      setForm(r.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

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
      // update name in auth context if changed
      if (res.data.profile.name !== user.name) {
        login({ ...user, name: res.data.profile.name, token: localStorage.getItem('token') });
      }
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

  if (loading) return <DashboardLayout><div className="spinner" /></DashboardLayout>;

  const isAgent = profile?.role === 'DELIVERY_AGENT';
  const avatarSrc = form.profilePicture || null;
  const initials = (profile?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: <FaUser /> },
    { id: 'address', label: 'Address', icon: <FaMapMarkerAlt /> },
    ...(isAgent ? [{ id: 'agent', label: 'Agent Details', icon: <FaTruck /> }] : []),
    { id: 'security', label: 'Security', icon: <FaShieldAlt /> },
  ];

  return (
    <DashboardLayout>
      <div className="profile-page">
        {/* Header Card */}
        <div className="profile-header-card">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">
              {avatarSrc
                ? <img src={avatarSrc} alt="avatar" />
                : <span className="avatar-initials">{initials}</span>}
            </div>
            {editing && (
              <>
                <button className="avatar-edit-btn" onClick={() => fileRef.current.click()} title="Change photo">
                  <FaCamera />
                </button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatarChange} />
              </>
            )}
          </div>
          <div className="profile-header-info">
            <h1>{profile?.name}</h1>
            <p className="profile-email"><FaEnvelope /> {profile?.email}</p>
            <span className={`role-badge role-${profile?.role?.toLowerCase()}`}>
              {profile?.role === 'DELIVERY_AGENT' ? 'Delivery Agent' : profile?.role === 'ADMIN' ? 'Admin' : 'Customer'}
            </span>
            {profile?.createdAt && (
              <p className="member-since">Member since {new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
            )}
          </div>
          <div className="profile-header-actions">
            {!editing
              ? <button className="btn btn-primary btn-sm" onClick={() => setEditing(true)}><FaEdit /> Edit Profile</button>
              : <>
                  <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                    <FaSave /> {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={handleCancel}><FaTimes /> Cancel</button>
                </>
            }
          </div>
        </div>

        {msg && (
          <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
            {msg.type === 'success' && <FaCheckCircle />} {msg.text}
          </div>
        )}

        {/* Tabs */}
        <div className="tab-bar" style={{ marginBottom: '1.5rem' }}>
          {tabs.map(t => (
            <button key={t.id} className={`tab-btn ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Personal Info Tab */}
        {activeTab === 'personal' && (
          <div className="profile-section card">
            <h3 className="section-heading"><FaUser /> Personal Information</h3>
            <div className="form-row">
              <Field label="Full Name" name="name" value={form.name || ''} editing={editing} onChange={handleChange} icon={<FaUser />} />
              <Field label="Email Address" name="email" value={form.email || ''} editing={false} onChange={handleChange} icon={<FaEnvelope />} hint="Email cannot be changed" />
            </div>
            <div className="form-row">
              <Field label="Phone Number" name="phone" value={form.phone || ''} editing={editing} onChange={handleChange} icon={<FaPhone />} placeholder="+91 XXXXX XXXXX" />
              <Field label="Alternate Phone" name="alternatePhone" value={form.alternatePhone || ''} editing={editing} onChange={handleChange} icon={<FaPhone />} placeholder="Optional" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label><FaVenusMars /> Gender</label>
                {editing
                  ? <select name="gender" className="form-control" value={form.gender || ''} onChange={handleChange}>
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  : <div className="field-display">{form.gender || <span className="text-muted">Not set</span>}</div>
                }
              </div>
              <Field label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth || ''} editing={editing} onChange={handleChange} icon={<FaCalendarAlt />} />
            </div>
          </div>
        )}

        {/* Address Tab */}
        {activeTab === 'address' && (
          <div className="profile-section card">
            <h3 className="section-heading"><FaMapMarkerAlt /> Address Details</h3>
            <div className="form-group">
              <label><FaMapMarkerAlt /> Street Address</label>
              {editing
                ? <textarea name="address" className="form-control" rows={3} value={form.address || ''} onChange={handleChange} placeholder="House/Flat No., Street, Area" />
                : <div className="field-display">{form.address || <span className="text-muted">Not set</span>}</div>
              }
            </div>
            <div className="form-row">
              <Field label="City" name="city" value={form.city || ''} editing={editing} onChange={handleChange} placeholder="e.g. Mumbai" />
              <Field label="State" name="state" value={form.state || ''} editing={editing} onChange={handleChange} placeholder="e.g. Maharashtra" />
            </div>
            <div className="form-row">
              <Field label="PIN Code" name="pincode" value={form.pincode || ''} editing={editing} onChange={handleChange} placeholder="6-digit PIN" />
              <div className="form-group">
                <label>Country</label>
                <div className="field-display">India 🇮🇳</div>
              </div>
            </div>
          </div>
        )}

        {/* Agent Details Tab */}
        {activeTab === 'agent' && isAgent && (
          <div className="profile-section card">
            <h3 className="section-heading"><FaTruck /> Agent Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label><FaTruck /> Vehicle Type</label>
                {editing
                  ? <select name="vehicleType" className="form-control" value={form.vehicleType || ''} onChange={handleChange}>
                      <option value="">Select vehicle</option>
                      <option value="Bike">Bike</option>
                      <option value="Car">Car</option>
                      <option value="Bicycle">Bicycle</option>
                      <option value="Van">Van</option>
                    </select>
                  : <div className="field-display vehicle-display">
                      {form.vehicleType ? <>{VEHICLE_ICONS[form.vehicleType] || <FaTruck />} {form.vehicleType}</> : <span className="text-muted">Not set</span>}
                    </div>
                }
              </div>
              <Field label="Vehicle Number" name="vehicleNumber" value={form.vehicleNumber || ''} editing={editing} onChange={handleChange} icon={<FaIdCard />} placeholder="e.g. MH12AB1234" />
            </div>
            <div className="form-row">
              <Field label="License Number" name="licenseNumber" value={form.licenseNumber || ''} editing={editing} onChange={handleChange} icon={<FaIdCard />} placeholder="Driving license number" />
              <Field label="Service Zone" name="agentZone" value={form.agentZone || ''} editing={editing} onChange={handleChange} icon={<FaMapMarkerAlt />} placeholder="e.g. Mumbai North" />
            </div>
            <div className="agent-status-card">
              <div className="agent-status-dot active" />
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>Agent Status</p>
                <p style={{ color: 'var(--secondary)', fontSize: 13 }}>Active &amp; Available for deliveries</p>
              </div>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="profile-section card">
            <h3 className="section-heading"><FaShieldAlt /> Security Settings</h3>
            <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: 14 }}>
              Keep your account secure by using a strong, unique password.
            </p>
            {pwMsg && (
              <div className={`alert ${pwMsg.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
                {pwMsg.type === 'success' && <FaCheckCircle />} {pwMsg.text}
              </div>
            )}
            <form onSubmit={handlePwChange}>
              <PwField label="Current Password" field="current" value={pwForm.current} show={showPw.current}
                onChange={v => setPwForm(f => ({ ...f, current: v }))}
                onToggle={() => setShowPw(s => ({ ...s, current: !s.current }))} />
              <PwField label="New Password" field="newPw" value={pwForm.newPw} show={showPw.newPw}
                onChange={v => setPwForm(f => ({ ...f, newPw: v }))}
                onToggle={() => setShowPw(s => ({ ...s, newPw: !s.newPw }))} />
              <PwField label="Confirm New Password" field="confirm" value={pwForm.confirm} show={showPw.confirm}
                onChange={v => setPwForm(f => ({ ...f, confirm: v }))}
                onToggle={() => setShowPw(s => ({ ...s, confirm: !s.confirm }))} />
              <button type="submit" className="btn btn-primary" disabled={pwSaving} style={{ marginTop: '0.5rem' }}>
                <FaLock /> {pwSaving ? 'Changing…' : 'Change Password'}
              </button>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function Field({ label, name, value, editing, onChange, icon, type = 'text', placeholder, hint }) {
  return (
    <div className="form-group">
      <label>{icon && <span style={{ marginRight: 6 }}>{icon}</span>}{label}</label>
      {editing
        ? <input type={type} name={name} className="form-control" value={value} onChange={onChange} placeholder={placeholder} />
        : <div className="field-display">{value || <span className="text-muted">Not set</span>}</div>
      }
      {hint && <small style={{ color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>{hint}</small>}
    </div>
  );
}

function PwField({ label, value, show, onChange, onToggle }) {
  return (
    <div className="form-group">
      <label><FaLock style={{ marginRight: 6 }} />{label}</label>
      <div className="pw-input-wrap">
        <input type={show ? 'text' : 'password'} className="form-control" value={value}
          onChange={e => onChange(e.target.value)} placeholder="••••••••" required />
        <button type="button" className="pw-toggle" onClick={onToggle}>
          {show ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );
}
