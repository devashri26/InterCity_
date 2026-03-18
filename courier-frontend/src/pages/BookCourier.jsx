import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { courierAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';

function calcPrice(weight) {
  if (!weight || weight <= 1) return 50;
  if (weight <= 5) return 100;
  if (weight <= 10) return 200;
  return Math.round(200 + (weight - 10) * 20);
}

export default function BookCourier() {
  const [form, setForm] = useState({ receiverName:'', receiverPhone:'', pickupAddress:'', destination:'', parcelType:'', weight:'' });
  const [booked, setBooked] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });
  const price = calcPrice(parseFloat(form.weight));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await courierAPI.create({ ...form, weight: parseFloat(form.weight) });
      setBooked(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (booked) return (
    <DashboardLayout>
      <div style={{ maxWidth:'500px', margin:'0 auto', textAlign:'center', padding:'2rem' }}>
        <div className="card">
          <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>🎉</div>
          <h2 style={{ marginBottom:'0.5rem' }}>Courier Booked!</h2>
          <p style={{ color:'var(--text-muted)', marginBottom:'1.5rem' }}>Your tracking ID is:</p>
          <div style={{ background:'rgba(108,99,255,0.15)', border:'2px dashed var(--primary)', borderRadius:'10px', padding:'1rem', marginBottom:'1.5rem' }}>
            <span style={{ fontSize:'1.8rem', fontWeight:'800', color:'var(--primary)', letterSpacing:'2px' }}>{booked.trackingId}</span>
          </div>
          <p style={{ color:'var(--text-muted)', marginBottom:'1.5rem' }}>Save this ID to track your parcel</p>
          <div style={{ display:'flex', gap:'1rem', justifyContent:'center' }}>
            <button className="btn btn-primary" onClick={() => navigate(`/track?id=${booked.trackingId}`)}>Track Parcel</button>
            <button className="btn btn-secondary" onClick={() => { setBooked(null); setForm({ receiverName:'', receiverPhone:'', pickupAddress:'', destination:'', parcelType:'', weight:'' }); }}>Book Another</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="book-container">
        <div className="page-header">
          <h1>📦 Book a Courier</h1>
          <p>Fill in the details below to schedule a pickup</p>
        </div>
        {error && <div className="alert alert-danger">❌ {error}</div>}
        <div className="card">
          <form onSubmit={handleSubmit}>
            <h3 style={{ marginBottom:'1.5rem', color:'var(--text-muted)', fontSize:'0.9rem', textTransform:'uppercase', letterSpacing:'0.05em' }}>Receiver Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Receiver Name</label>
                <input className="form-control" placeholder="Full name" required value={form.receiverName} onChange={set('receiverName')} />
              </div>
              <div className="form-group">
                <label>Receiver Phone</label>
                <input className="form-control" type="tel" placeholder="+91 XXXXX XXXXX" required value={form.receiverPhone} onChange={set('receiverPhone')} />
              </div>
            </div>
            <h3 style={{ margin:'1rem 0 1.5rem', color:'var(--text-muted)', fontSize:'0.9rem', textTransform:'uppercase', letterSpacing:'0.05em' }}>Parcel Details</h3>
            <div className="form-group">
              <label>Pickup Address</label>
              <input className="form-control" placeholder="Your full pickup address" required value={form.pickupAddress} onChange={set('pickupAddress')} />
            </div>
            <div className="form-group">
              <label>Destination Address</label>
              <input className="form-control" placeholder="Delivery destination" required value={form.destination} onChange={set('destination')} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Parcel Type</label>
                <select className="form-control" required value={form.parcelType} onChange={set('parcelType')}>
                  <option value="">Select type</option>
                  {['Documents','Electronics','Clothing','Food','Fragile','Other'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input className="form-control" type="number" placeholder="e.g. 2.5" min="0.1" step="0.1" required value={form.weight} onChange={set('weight')} />
              </div>
            </div>
            <div className="price-estimate">
              <div>
                <div className="price-label">Estimated Price</div>
                <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>Based on weight</div>
              </div>
              <div className="price-value">₹ {form.weight ? price : '--'}</div>
            </div>
            <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? 'Booking...' : '🚀 Book Courier'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
