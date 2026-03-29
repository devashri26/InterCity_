import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { courierAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import { FaBox, FaCheckCircle, FaArrowRight } from 'react-icons/fa';

// Calculate weight cost based on weight in kg
function getWeightCost(weight) {
  if (!weight || weight <= 0) return 0;
  
  // Weight categories (in kg)
  if (weight <= 0.5) return 20;      // Light: ₹20 (up to 500g)
  if (weight <= 1) return 30;        // Medium: ₹30 (up to 1kg)
  if (weight <= 2) return 50;        // Heavy: ₹50 (up to 2kg)
  if (weight <= 5) return 80;        // Very Heavy: ₹80 (up to 5kg)
  return 100 + (weight - 5) * 10;    // Extra Heavy: ₹100 + ₹10 per kg above 5kg
}

// Calculate price based on weight and distance
// Formula: Total Price = ₹20 (Base) + Weight Cost + (Distance × ₹5)
function calcPrice(weight, distance) {
  if (!weight || !distance) return 0;
  
  const basePrice = 20;              // Base price: ₹20
  const weightCost = getWeightCost(weight);  // Weight cost based on category
  const distanceCharge = distance * 5;       // Distance charge: ₹5 per km
  
  const totalPrice = basePrice + weightCost + distanceCharge;
  
  return Math.round(totalPrice);
}

export default function BookCourier() {
  const [form, setForm] = useState({ receiverName:'', receiverPhone:'', pickupAddress:'', destination:'', parcelType:'', weight:'', weightUnit:'g', distance:'' });
  const [booked, setBooked] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (f) => (e) => {
    setForm({ ...form, [f]: e.target.value });
  };

  const price = calcPrice(
    parseFloat(form.weight) * (form.weightUnit === 'g' ? 0.001 : 1), 
    parseFloat(form.distance)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); 
    setError('');
    try {
      // Convert weight to kg
      const weightRaw = parseFloat(form.weight);
      const distanceValue = parseFloat(form.distance);
      const weightInKg = weightRaw * (form.weightUnit === 'g' ? 0.001 : 1);

      if (!Number.isFinite(weightInKg) || weightInKg <= 0) {
        setError('Enter a valid weight.');
        return;
      }
      if (!Number.isFinite(distanceValue) || distanceValue <= 0) {
        setError('Enter a valid distance.');
        return;
      }
      
      const { data } = await courierAPI.create({ 
        ...form, 
        weight: weightInKg,
        distance: distanceValue
      });
      setBooked(data);
    } catch (err) {
      const status = err?.response?.status;
      const payload = err?.response?.data;
      const msg = payload?.message || payload?.error;
      // Show backend error clearly so we can fix the actual cause (auth/validation/etc).
      setError(
        msg
          ? `Booking failed (${status}): ${msg}`
          : `Booking failed (${status}): ${typeof payload === 'string' ? payload : JSON.stringify(payload)}`
      );
    } finally {
      setLoading(false);
    }
  };

  if (booked) return (
    <DashboardLayout>
      <div style={{ maxWidth:'550px', margin:'0 auto', padding:'3rem 2rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize:'5rem', marginBottom:'1.5rem', color: 'var(--secondary)' }}><FaCheckCircle /></div>
          <h2 style={{ marginBottom:'0.75rem', fontSize:'1.875rem', fontWeight:'600', color:'var(--text-primary)' }}>Booking Created!</h2>
          <p style={{ color:'var(--text-secondary)', marginBottom:'2rem', fontSize:'14px' }}>Your tracking ID is:</p>
          <div style={{ background:'rgba(124, 58, 237, 0.08)', border:'2px dashed var(--primary)', borderRadius:'12px', padding:'1.5rem', marginBottom:'2rem' }}>
            <span style={{ fontSize:'2rem', fontWeight:'700', color:'var(--primary)', letterSpacing:'3px', fontFamily:'monospace' }}>{booked.trackingId}</span>
          </div>
          <p style={{ color:'var(--text-secondary)', marginBottom:'2rem', fontSize:'14px' }}>Proceed to payment to confirm your booking</p>
          <div style={{ display:'flex', gap:'1rem', justifyContent:'center', flexWrap:'wrap' }}>
            <button className="btn btn-primary" onClick={() => {
              const weightInKg = parseFloat(form.weight) * (form.weightUnit === 'g' ? 0.001 : 1);
              const calculatedPrice = calcPrice(weightInKg, parseFloat(form.distance));
              navigate('/payment', { state: { booking: booked, price: calculatedPrice } });
            }}><FaArrowRight /> Proceed to Payment</button>
            <button className="btn btn-secondary" onClick={() => { setBooked(null); setForm({ receiverName:'', receiverPhone:'', pickupAddress:'', destination:'', parcelType:'', weight:'', weightUnit:'g', distance:'' }); }}><FaBox /> Book Another</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="book-container">
        <div className="page-header">
          <h1><FaBox /> Book a Courier</h1>
          <p>Fill in the details below to schedule a pickup and delivery</p>
        </div>
        {error && <div className="alert alert-danger"><FaCheckCircle /> {error}</div>}
        <div className="card">
          <form onSubmit={handleSubmit}>
            <h3 style={{ marginBottom:'1.5rem', color:'var(--text-secondary)', fontSize:'12px', textTransform:'uppercase', letterSpacing:'0.05em', fontWeight:'600' }}>Receiver Details</h3>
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
            <h3 style={{ margin:'1.5rem 0 1.5rem', color:'var(--text-secondary)', fontSize:'12px', textTransform:'uppercase', letterSpacing:'0.05em', fontWeight:'600' }}>Parcel Details</h3>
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
                <label>Weight</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    className="form-control" 
                    type="number" 
                    placeholder="e.g. 100 or 2.5" 
                    min="0.1" 
                    step="0.1" 
                    required 
                    value={form.weight} 
                    onChange={set('weight')}
                    style={{ flex: 1 }}
                  />
                  <select 
                    className="form-control" 
                    value={form.weightUnit || 'g'} 
                    onChange={(e) => setForm({ ...form, weightUnit: e.target.value })}
                    style={{ width: '80px' }}
                  >
                    <option value="g">Grams</option>
                    <option value="kg">Kilos</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label>Distance (km)</label>
              <input className="form-control" type="number" placeholder="e.g. 15" min="0.1" step="0.1" required value={form.distance} onChange={set('distance')} />
            </div>
            <div className="price-estimate">
              <div>
                <div className="price-label">Estimated Price</div>
                <div style={{ fontSize:'12px', color:'var(--text-muted)', marginTop:'0.25rem' }}>
                  {form.weight && form.distance 
                    ? `Weight: ${form.weight}${form.weightUnit || 'g'} | Distance: ${form.distance}km`
                    : 'Enter weight & distance to calculate'}
                </div>
              </div>
              <div className="price-value">₹ {form.weight && form.distance ? price : '--'}</div>
            </div>
            <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? 'Booking...' : <><FaBox /> Book Courier</>}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
