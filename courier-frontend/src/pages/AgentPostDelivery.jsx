import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { courierAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import { 
  Package, 
  CheckCircle2, 
  ArrowRight, 
  MapPin, 
  User, 
  Phone, 
  AlertCircle,
  Truck
} from 'lucide-react';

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
    parcelType: 'Documents', 
    weight: '1',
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
      setError(err.response?.data?.message || 'Failed to post delivery to network');
    } finally {
      setLoading(false);
    }
  };

  if (posted) {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: '560px', margin: '3rem auto', textAlign: 'center' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '24px', padding: '3rem 2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-md)' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <CheckCircle2 size={40} />
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.5rem' }}>
              Dispatch Posted Successfully!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2rem' }}>
              This parcel has been registered and is now visible to the fleet for pickup.
            </p>

            <div style={{ background: 'var(--primary-subtle)', borderRadius: '16px', padding: '1.5rem', border: '1px dashed var(--primary)', marginBottom: '2rem' }}>
              <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Tracking ID</div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary)', fontFamily: 'monospace', marginTop: '4px' }}>
                {posted.trackingId}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-primary" 
                onClick={() => navigate('/agent')}
                style={{ padding: '0.85rem 1.5rem', borderRadius: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                Back to Dashboard <ArrowRight size={16} />
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => {
                  setPosted(null);
                  setForm({
                    senderName: '', 
                    senderPhone: '', 
                    receiverName: '', 
                    receiverPhone: '', 
                    pickupAddress: '', 
                    destination: '', 
                    parcelType: 'Documents', 
                    weight: '1',
                    description: ''
                  });
                }}
                style={{ padding: '0.85rem 1.5rem', borderRadius: '12px' }}
              >
                Post Another
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '880px', margin: '0 auto' }}>
        
        {/* HEADER */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.35rem' }}>
            Post Delivery for Network
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Register an offline or partner-collected parcel into the Intercity dispatch network.
          </p>
        </div>

        {error && (
          <div style={{ padding: '0.85rem 1.25rem', background: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: '12px', color: '#B91C1C', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.75rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Sender / Pickup */}
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1rem' }}>Sender & Pickup</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Sender Name</label>
                  <input className="form-control" required value={form.senderName} onChange={set('senderName')} placeholder="Full name" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Sender Phone</label>
                  <input className="form-control" type="tel" required value={form.senderPhone} onChange={set('senderPhone')} placeholder="+91 XXXXX XXXXX" />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Doorstep Pickup Address</label>
                <input className="form-control" required value={form.pickupAddress} onChange={set('pickupAddress')} placeholder="Pickup location" />
              </div>
            </div>

            {/* Receiver / Drop */}
            <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1rem' }}>Receiver & Destination</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Receiver Name</label>
                  <input className="form-control" required value={form.receiverName} onChange={set('receiverName')} placeholder="Recipient name" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Receiver Phone</label>
                  <input className="form-control" type="tel" required value={form.receiverPhone} onChange={set('receiverPhone')} placeholder="+91 XXXXX XXXXX" />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Delivery Destination Address</label>
                <input className="form-control" required value={form.destination} onChange={set('destination')} placeholder="Destination address" />
              </div>
            </div>

            {/* Package Spec */}
            <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1rem' }}>Package Specifications</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Category</label>
                  <select className="form-control" value={form.parcelType} onChange={set('parcelType')}>
                    {['Documents', 'Electronics', 'Clothing', 'Food', 'Fragile', 'Other'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>Weight (kg)</label>
                  <input className="form-control" type="number" step="0.1" min="0.1" required value={form.weight} onChange={set('weight')} placeholder="e.g. 1.5" />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F1F5F9', paddingTop: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Calculated Base Fare: </span>
                <strong style={{ fontSize: '1.25rem', color: 'var(--navy)' }}>₹{price}</strong>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ padding: '0.85rem 1.75rem', borderRadius: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                {loading ? 'Posting...' : 'Post Delivery to Fleet'}
                <ArrowRight size={16} />
              </button>
            </div>

          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
