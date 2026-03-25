import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { courierAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import { FaBox, FaCheckCircle, FaArrowRight, FaMapMarkerAlt, FaUser, FaPhone, FaWeight, FaTag } from 'react-icons/fa';

function calcPrice(weight) {
  if (!weight || weight <= 1) return 50;
  if (weight <= 5) return 100;
  if (weight <= 10) return 200;
  return Math.round(200 + (weight - 10) * 20);
}

export default function AgentPostDelivery() {
  const [form, setForm] = useState({ 
    senderName: '', 
    senderPhone: '', 
    receiverName: '', 
    receiverPhone: '', 
    pickupAddress: '', 
    destination: '', 
    parcelType: '', 
    weight: '',
    description: ''
  });
  const [posted, setPosted] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });
  const price = calcPrice(parseFloat(form.weight));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await courierAPI.create({ 
        ...form, 
        weight: parseFloat(form.weight),
        receiverName: form.receiverName || form.senderName,
        receiverPhone: form.receiverPhone || form.senderPhone
      });
      setPosted(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post delivery');
    } finally {
      setLoading(false);
    }
  };

  if (posted) return (
    <DashboardLayout>
      <div style={{ maxWidth: '550px', margin: '0 auto', padding: '3rem 2rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '5rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
            <FaCheckCircle />
          </div>
          <h2 style={{ marginBottom: '0.75rem', fontSize: '1.875rem', fontWeight: '600', color: 'var(--text-primary)' }}>
            Delivery Posted Successfully!
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '14px' }}>
            Other agents can now accept this delivery
          </p>
          <div style={{ background: 'rgba(124, 58, 237, 0.08)', border: '2px dashed var(--primary)', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem' }}>
            <span style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary)', letterSpacing: '3px', fontFamily: 'monospace' }}>
              {posted.trackingId}
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '14px' }}>
            Tracking ID: {posted.trackingId}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate('/agent')}>
              <FaArrowRight /> Back to Dashboard
            </button>
            <button className="btn btn-secondary" onClick={() => { 
              setPosted(null); 
              setForm({ 
                senderName: '', 
                senderPhone: '', 
                receiverName: '', 
                receiverPhone: '', 
                pickupAddress: '', 
                destination: '', 
                parcelType: '', 
                weight: '',
                description: ''
              }); 
            }}>
              <FaBox /> Post Another
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="book-container">
        <div className="page-header">
          <h1><FaBox /> Post a Delivery</h1>
          <p>Create a new delivery job for other agents to pick up</p>
        </div>
        {error && <div className="alert alert-danger"><FaCheckCircle /> {error}</div>}
        <div className="card">
          <form onSubmit={handleSubmit}>
            {/* Sender Details */}
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>
              <FaUser /> Sender Details
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label>Sender Name</label>
                <input 
                  className="form-control" 
                  placeholder="Your full name" 
                  required 
                  value={form.senderName} 
                  onChange={set('senderName')} 
                />
              </div>
              <div className="form-group">
                <label>Sender Phone</label>
                <input 
                  className="form-control" 
                  type="tel" 
                  placeholder="+91 XXXXX XXXXX" 
                  required 
                  value={form.senderPhone} 
                  onChange={set('senderPhone')} 
                />
              </div>
            </div>

            {/* Receiver Details */}
            <h3 style={{ margin: '1.5rem 0 1.5rem', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>
              <FaUser /> Receiver Details
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label>Receiver Name</label>
                <input 
                  className="form-control" 
                  placeholder="Receiver full name" 
                  value={form.receiverName} 
                  onChange={set('receiverName')} 
                />
              </div>
              <div className="form-group">
                <label>Receiver Phone</label>
                <input 
                  className="form-control" 
                  type="tel" 
                  placeholder="+91 XXXXX XXXXX" 
                  value={form.receiverPhone} 
                  onChange={set('receiverPhone')} 
                />
              </div>
            </div>

            {/* Delivery Details */}
            <h3 style={{ margin: '1.5rem 0 1.5rem', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>
              <FaMapMarkerAlt /> Delivery Details
            </h3>
            <div className="form-group">
              <label>Pickup Address</label>
              <input 
                className="form-control" 
                placeholder="Full pickup address" 
                required 
                value={form.pickupAddress} 
                onChange={set('pickupAddress')} 
              />
            </div>
            <div className="form-group">
              <label>Destination Address</label>
              <input 
                className="form-control" 
                placeholder="Full delivery destination" 
                required 
                value={form.destination} 
                onChange={set('destination')} 
              />
            </div>

            {/* Parcel Details */}
            <h3 style={{ margin: '1.5rem 0 1.5rem', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>
              <FaBox /> Parcel Details
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label>Parcel Type</label>
                <select 
                  className="form-control" 
                  required 
                  value={form.parcelType} 
                  onChange={set('parcelType')}
                >
                  <option value="">Select type</option>
                  {['Documents', 'Electronics', 'Clothing', 'Food', 'Fragile', 'Other'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input 
                  className="form-control" 
                  type="number" 
                  placeholder="e.g. 2.5" 
                  min="0.1" 
                  step="0.1" 
                  required 
                  value={form.weight} 
                  onChange={set('weight')} 
                />
              </div>
            </div>

            {/* Description */}
            <div className="form-group">
              <label>Description (Optional)</label>
              <textarea 
                className="form-control" 
                placeholder="Add any special instructions or notes about the parcel"
                rows="3"
                value={form.description} 
                onChange={set('description')}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Price Estimate */}
            <div className="price-estimate">
              <div>
                <div className="price-label">Delivery Commission</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Based on weight
                </div>
              </div>
              <div className="price-value">₹ {form.weight ? price : '--'}</div>
            </div>

            {/* Submit Button */}
            <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? 'Posting...' : <><FaBox /> Post Delivery</>}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
