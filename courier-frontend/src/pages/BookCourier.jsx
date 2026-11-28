import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courierAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import { 
  Package, 
  MapPin, 
  User, 
  Phone, 
  Clock, 
  Zap, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  AlertCircle, 
  Scale, 
  Navigation,
  Sparkles,
  Info
} from 'lucide-react';

function calcFallbackPrice(weightKg, distanceKm, speed = 'STANDARD', isFragile = false) {
  if (!weightKg || !distanceKm) return null;
  const basePrice = 20;
  let weightCost = 20;
  if (weightKg <= 0.5) weightCost = 20;
  else if (weightKg <= 1) weightCost = 30;
  else if (weightKg <= 2) weightCost = 50;
  else if (weightKg <= 5) weightCost = 80;
  else weightCost = 100 + (weightKg - 5) * 10;

  const distanceCost = distanceKm * 5;
  const subtotal = basePrice + weightCost + distanceCost;

  const hour = new Date().getHours();
  const isPeak = (hour >= 8 && hour < 11) || (hour >= 17 && hour < 21);
  const surgeMultiplier = isPeak ? 1.25 : 1.0;
  const surged = subtotal * surgeMultiplier;
  const surgeAmount = Math.round((surged - subtotal) * 100) / 100;

  let urgencyCost = 0;
  if (speed === 'EXPRESS') urgencyCost = Math.max(30, subtotal * 0.40);
  else if (speed === 'SAME_DAY') urgencyCost = Math.max(20, subtotal * 0.20);

  const fragileCost = isFragile ? 25 : 0;
  const total = Math.round(surged + urgencyCost + fragileCost);

  return {
    basePrice,
    weightCost,
    distanceCost: Math.round(distanceCost * 100) / 100,
    surgeMultiplier,
    surgeAmount,
    urgencyCost: Math.round(urgencyCost * 100) / 100,
    fragileCost,
    totalPrice: total,
    isPeakHour: isPeak,
    peakReason: isPeak ? 'Peak rush hour surge (1.25x applied)' : 'Standard traffic rates'
  };
}

export default function BookCourier() {
  const [form, setForm] = useState({
    receiverName: '',
    receiverPhone: '',
    pickupAddress: '',
    destination: '',
    parcelType: 'Documents',
    weight: '1',
    weightUnit: 'kg',
    distance: '10',
    deliverySpeed: 'STANDARD',
    isFragile: false,
    scheduledPickupTime: null,
    isScheduled: false,
    couponCode: '',
  });
  const [fareEstimate, setFareEstimate] = useState(null);
  const [booked, setBooked] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [couponValidation, setCouponValidation] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const navigate = useNavigate();

  // Load saved addresses on component mount
  useEffect(() => {
    loadSavedAddresses();
  }, []);

  const loadSavedAddresses = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/address-book/my-addresses', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSavedAddresses(data || []);
      }
    } catch (err) {
      console.log('Could not load saved addresses:', err.message);
    }
  };

  const set = (f) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [f]: val });
  };

  // C3: Validate Coupon
  const validateCoupon = async () => {
    if (!form.couponCode.trim()) {
      setCouponValidation(null);
      return;
    }
    
    setCouponLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          couponCode: form.couponCode,
          cartValue: fareEstimate?.totalPrice || 0
        })
      });
      const data = await response.json();
      setCouponValidation(data);
    } catch (err) {
      setCouponValidation({ isValid: false, message: 'Error validating coupon' });
    } finally {
      setCouponLoading(false);
    }
  };

  // Live dynamic fare recalculation
  useEffect(() => {
    const weightRaw = parseFloat(form.weight);
    const distRaw = parseFloat(form.distance);
    if (!Number.isFinite(weightRaw) || weightRaw <= 0 || !Number.isFinite(distRaw) || distRaw <= 0) {
      setFareEstimate(null);
      return;
    }

    const weightInKg = weightRaw * (form.weightUnit === 'g' ? 0.001 : 1);
    
    let isMounted = true;
    courierAPI.calculateFare({
      weight: weightInKg,
      distance: distRaw,
      parcelType: form.parcelType,
      deliverySpeed: form.deliverySpeed,
      isFragile: form.isFragile
    }).then(res => {
      if (isMounted && res.data) setFareEstimate(res.data);
    }).catch(() => {
      if (isMounted) {
        setFareEstimate(calcFallbackPrice(weightInKg, distRaw, form.deliverySpeed, form.isFragile));
      }
    });

    return () => { isMounted = false; };
  }, [form.weight, form.weightUnit, form.distance, form.deliverySpeed, form.isFragile, form.parcelType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); 
    setError('');
    try {
      const weightRaw = parseFloat(form.weight);
      const distanceValue = parseFloat(form.distance);
      const weightInKg = weightRaw * (form.weightUnit === 'g' ? 0.001 : 1);

      if (!Number.isFinite(weightInKg) || weightInKg <= 0) {
        setError('Please enter a valid weight.');
        return;
      }
      if (!Number.isFinite(distanceValue) || distanceValue <= 0) {
        setError('Please enter a valid distance.');
        return;
      }
      
      // Calculate discount the SAME way as displayed in fare breakdown
      let scheduledDiscount = 0;
      let couponDiscount = 0;
      
      // If scheduled checkbox is checked, apply 5% discount
      if (form.isScheduled) {
        scheduledDiscount = (fareEstimate?.totalPrice || 0) * 0.05;
      }
      
      // If coupon is valid, add coupon discount
      if (couponValidation?.isValid) {
        couponDiscount = couponValidation.discountAmount || 0;
      }
      
      const totalDiscount = scheduledDiscount + couponDiscount;
      
      const { data } = await courierAPI.create({ 
        ...form, 
        weight: weightInKg,
        distance: distanceValue,
        couponCode: form.couponCode,
        discountAmount: totalDiscount
      });
      setBooked(data);
    } catch (err) {
      const status = err?.response?.status;
      const payload = err?.response?.data;
      const msg = payload?.message || payload?.error;
      setError(
        msg
          ? `Booking failed: ${msg}`
          : `Booking failed (${status}): ${typeof payload === 'string' ? payload : JSON.stringify(payload)}`
      );
    } finally {
      setLoading(false);
    }
  };

  // SUCCESS BANNER AFTER BOOKING
  if (booked) {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: '580px', margin: '2rem auto', padding: '1rem' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '24px', padding: '3rem 2.5rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-lg)', textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <CheckCircle2 size={40} />
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.5rem' }}>
              Booking Confirmed!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2rem' }}>
              Your parcel dispatch request has been registered in the Intercity queue.
            </p>

            <div style={{ background: 'var(--primary-subtle)', borderRadius: '16px', padding: '1.5rem', border: '1px dashed var(--primary)', marginBottom: '1.75rem' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Shipment Tracking ID</div>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary)', fontFamily: 'monospace', marginTop: '4px' }}>
                {booked.trackingId}
              </div>
            </div>

            <div style={{ background: '#F8FAFC', borderRadius: '14px', padding: '1.25rem', marginBottom: '2rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.65rem', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: '#64748B' }}>Recipient:</span>
                <strong style={{ color: 'var(--navy)' }}>{booked.receiverName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: '#64748B' }}>Speed Tier:</span>
                <strong style={{ color: 'var(--navy)' }}>{booked.deliverySpeed || 'STANDARD'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', borderTop: '1px solid #E2E8F0', paddingTop: '0.65rem' }}>
                <span style={{ color: 'var(--navy)', fontWeight: '700' }}>Original Price:</span>
                <strong style={{ color: 'var(--navy)', fontSize: '1rem' }}>₹{(booked.price).toFixed(2)}</strong>
              </div>
              {booked.discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#16A34A', fontWeight: '600' }}>
                  <span>Discounts Applied:</span>
                  <strong>-₹{booked.discountAmount.toFixed(2)}</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', paddingTop: '0.65rem' }}>
                <span style={{ color: 'var(--navy)', fontWeight: '700' }}>Final Amount:</span>
                <strong style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>₹{(booked.price - (booked.discountAmount || 0)).toFixed(2)}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/payment', { state: { booking: booked, price: booked.price - (booked.discountAmount || 0), discountAmount: booked.discountAmount || 0 } })}
                style={{ flex: 1, padding: '0.85rem', borderRadius: '12px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              >
                Proceed to Payment <ArrowRight size={18} />
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setBooked(null);
                  setForm({
                    receiverName: '',
                    receiverPhone: '',
                    pickupAddress: '',
                    destination: '',
                    parcelType: 'Documents',
                    weight: '1',
                    weightUnit: 'kg',
                    distance: '10',
                    deliverySpeed: 'STANDARD',
                    isFragile: false
                  });
                }}
                style={{ padding: '0.85rem 1.5rem', borderRadius: '12px' }}
              >
                Book Another
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* HEADER */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.35rem' }}>
            Book a Courier Delivery
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Schedule an instant doorstep pickup with transparent dynamic pricing and live route tracking.
          </p>
        </div>

        {error && (
          <div style={{ padding: '1rem 1.25rem', background: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: '12px', color: '#B91C1C', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.75rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) minmax(0, 1.2fr)', gap: '2rem', alignItems: 'start' }}>
            
            {/* LEFT COLUMN: FORM SECTIONS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              
              {/* 1. RECEIVER DETAILS */}
              <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <User size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)' }}>Recipient Details</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Receiver Name *
                    </label>
                    <input
                      className="form-control"
                      placeholder="e.g. Priya Sharma"
                      required
                      value={form.receiverName}
                      onChange={set('receiverName')}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Receiver Phone *
                    </label>
                    <input
                      className="form-control"
                      type="tel"
                      placeholder="+91 98765 43210"
                      required
                      value={form.receiverPhone}
                      onChange={set('receiverPhone')}
                    />
                  </div>
                </div>
              </div>

              {/* 2. PICKUP & DROP ADDRESSES */}
              <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <MapPin size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)' }}>Pickup & Destination Route</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Doorstep Pickup Address *
                    </label>
                    {savedAddresses.length > 0 && (
                      <select
                        className="form-control"
                        style={{ marginBottom: '0.5rem' }}
                        onChange={(e) => {
                          if (e.target.value) {
                            const selected = savedAddresses.find(a => a.id == e.target.value);
                            if (selected) {
                              setForm({
                                ...form,
                                pickupAddress: `${selected.addressLine1}${selected.addressLine2 ? ', ' + selected.addressLine2 : ''}, ${selected.city}`
                              });
                            }
                          }
                        }}
                        defaultValue=""
                      >
                        <option value="">-- Select from saved addresses --</option>
                        {savedAddresses.map(addr => (
                          <option key={addr.id} value={addr.id}>
                            {addr.addressLine1}, {addr.city} {addr.isDefault ? '(Default)' : ''}
                          </option>
                        ))}
                      </select>
                    )}
                    <input
                      className="form-control"
                      placeholder="House / Flat No, Street, Landmark, Pune"
                      required
                      value={form.pickupAddress}
                      onChange={set('pickupAddress')}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Delivery Destination Address *
                    </label>
                    <input
                      className="form-control"
                      placeholder="Destination Address, Mumbai / Pune"
                      required
                      value={form.destination}
                      onChange={set('destination')}
                    />
                  </div>
                </div>
              </div>

              {/* 3. PARCEL SPECIFICATIONS */}
              <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <Package size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)' }}>Parcel Specifications</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Category / Type
                    </label>
                    <select className="form-control" value={form.parcelType} onChange={set('parcelType')}>
                      {['Documents', 'Electronics', 'Clothing', 'Food & Perishables', 'Fragile & Glassware', 'Medical / Pharma', 'Other'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Package Weight
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        className="form-control"
                        type="number"
                        min="0.1"
                        step="0.1"
                        required
                        value={form.weight}
                        onChange={set('weight')}
                        style={{ flex: 1 }}
                      />
                      <select 
                        className="form-control" 
                        value={form.weightUnit} 
                        onChange={(e) => setForm({ ...form, weightUnit: e.target.value })}
                        style={{ width: '75px' }}
                      >
                        <option value="kg">kg</option>
                        <option value="g">gm</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Distance (km)
                    </label>
                    <input
                      className="form-control"
                      type="number"
                      min="0.5"
                      step="0.5"
                      required
                      value={form.distance}
                      onChange={set('distance')}
                    />
                  </div>
                </div>

                {/* Fragile Checkbox */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1rem', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isFragile}
                    onChange={set('isFragile')}
                    style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
                  />
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--navy)' }}>
                      Fragile / Delicate Handling
                    </div>
                    <div style={{ fontSize: '0.775rem', color: '#64748B' }}>
                      Applies bubble cushioning and high-priority transit care (+₹25)
                    </div>
                  </div>
                </label>
              </div>

              {/* 4. SPEED & URGENCY TIERS */}
              <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <Zap size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)' }}>Delivery Speed Tier</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                  {[
                    { id: 'STANDARD', title: 'Standard', desc: 'Doorstep transit (1-2 days)', badge: 'Economy' },
                    { id: 'SAME_DAY', title: 'Same Day', desc: 'Delivered within 6-8 hours', badge: '+20%' },
                    { id: 'EXPRESS', title: 'Express Flash', desc: 'Direct express dispatch (under 2h)', badge: 'Priority' }
                  ].map((tier) => {
                    const isSelected = form.deliverySpeed === tier.id;
                    return (
                      <div
                        key={tier.id}
                        onClick={() => setForm({ ...form, deliverySpeed: tier.id })}
                        style={{
                          border: isSelected ? '2px solid var(--primary)' : '1px solid #E2E8F0',
                          background: isSelected ? 'var(--primary-subtle)' : '#FFFFFF',
                          borderRadius: '14px',
                          padding: '1.15rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          position: 'relative'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.95rem', fontWeight: '700', color: isSelected ? 'var(--primary)' : 'var(--navy)' }}>
                            {tier.title}
                          </span>
                          <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '10px', background: isSelected ? 'var(--primary)' : '#E2E8F0', color: isSelected ? '#FFFFFF' : '#64748B', fontWeight: '700' }}>
                            {tier.badge}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.775rem', color: '#64748B', margin: 0 }}>
                          {tier.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SCHEDULED PICKUP */}
              <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <Clock size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)' }}>Scheduled Pickup</h3>
                  <span style={{ fontSize: '0.7rem', background: '#DCFCE7', color: '#166534', padding: '2px 6px', borderRadius: '8px', fontWeight: '700' }}>5% OFF</span>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1rem', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', cursor: 'pointer', marginBottom: '1rem' }}>
                  <input
                    type="checkbox"
                    checked={form.isScheduled}
                    onChange={(e) => setForm({ ...form, isScheduled: e.target.checked, scheduledPickupTime: null })}
                    style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
                  />
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--navy)' }}>
                      Schedule Pickup for Future Date
                    </div>
                    <div style={{ fontSize: '0.775rem', color: '#64748B' }}>
                      Get 5% discount when booking 24+ hours in advance
                      {fareEstimate && fareEstimate.basePrice > 0 && (
                        <span style={{ color: '#16A34A', fontWeight: '700', marginLeft: '0.5rem' }}>
                          (Save ₹{(fareEstimate.basePrice * 0.05).toFixed(2)})
                        </span>
                      )}
                    </div>
                  </div>
                </label>

                {form.isScheduled && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Pickup Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={form.scheduledPickupTime || ''}
                      onChange={(e) => setForm({ ...form, scheduledPickupTime: e.target.value })}
                      className="form-control"
                      min={new Date().toISOString().slice(0, 16)}
                      style={{ marginTop: '0.5rem' }}
                    />
                    <p style={{ fontSize: '0.775rem', color: '#64748B', marginTop: '0.5rem' }}>
                      ⏰ Must be at least 24 hours from now for discount eligibility
                    </p>
                  </div>
                )}
              </div>

              {/* COUPON CODE */}
              <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <Sparkles size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)' }}>Promo/Coupon Code</h3>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--navy)', marginBottom: '0.35rem' }}>
                      Enter Coupon Code
                    </label>
                    <input
                      type="text"
                      value={form.couponCode}
                      onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })}
                      placeholder="e.g., WELCOME10"
                      className="form-control"
                      disabled={couponLoading}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={validateCoupon}
                      disabled={couponLoading || !form.couponCode.trim()}
                      className="btn btn-secondary"
                      style={{ padding: '0.65rem 1.25rem', borderRadius: '10px', fontWeight: '700', fontSize: '0.85rem' }}
                    >
                      {couponLoading ? 'Validating...' : 'Validate'}
                    </button>
                  </div>
                </div>

                {couponValidation && (
                  <div style={{
                    marginTop: '1rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    background: couponValidation.isValid ? '#DCFCE7' : '#FEE2E2',
                    border: `1px solid ${couponValidation.isValid ? '#86EFAC' : '#FCA5A5'}`,
                    color: couponValidation.isValid ? '#166534' : '#B91C1C',
                    fontSize: '0.85rem'
                  }}>
                    {couponValidation.isValid ? '✓' : '✗'} {couponValidation.message}
                    {couponValidation.isValid && couponValidation.discountAmount && (
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.25rem' }}>
                        Discount: ₹{couponValidation.discountAmount}
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* RIGHT COLUMN: STICKY FARE BREAKDOWN CARD */}
            <div style={{ position: 'sticky', top: '100px' }}>
              <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-md)' }}>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--navy)' }}>Fare Breakdown</h3>
                    <p style={{ fontSize: '0.78rem', color: '#64748B' }}>Real-time dynamic pricing model</p>
                  </div>
                  <span style={{ fontSize: '0.75rem', background: '#DCFCE7', color: '#166534', padding: '3px 8px', borderRadius: '12px', fontWeight: '700' }}>
                    Live
                  </span>
                </div>

                {fareEstimate ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748B' }}>
                      <span>Base Dispatch Fee</span>
                      <strong style={{ color: 'var(--navy)' }}>₹{fareEstimate.basePrice || 20}</strong>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748B' }}>
                      <span>Weight Charges ({form.weight} {form.weightUnit})</span>
                      <strong style={{ color: 'var(--navy)' }}>₹{fareEstimate.weightCost}</strong>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748B' }}>
                      <span>Distance ({form.distance} km @ ₹5/km)</span>
                      <strong style={{ color: 'var(--navy)' }}>₹{fareEstimate.distanceCost}</strong>
                    </div>

                    {fareEstimate.urgencyCost > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--primary)' }}>
                        <span>Speed Surcharge ({form.deliverySpeed})</span>
                        <strong>+₹{fareEstimate.urgencyCost}</strong>
                      </div>
                    )}

                    {fareEstimate.fragileCost > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#D97706' }}>
                        <span>Fragile Protection Fee</span>
                        <strong>+₹{fareEstimate.fragileCost}</strong>
                      </div>
                    )}

                    {fareEstimate.surgeMultiplier > 1 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#DC2626', background: '#FEE2E2', padding: '6px 10px', borderRadius: '8px' }}>
                        <span>Peak Rush Surge ({fareEstimate.surgeMultiplier}x)</span>
                        <strong>+₹{fareEstimate.surgeAmount}</strong>
                      </div>
                    )}

                    {form.isScheduled && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#16A34A', background: '#DCFCE7', padding: '6px 10px', borderRadius: '8px' }}>
                        <span>Scheduled Pickup Discount (5%)</span>
                        <strong>-₹{(fareEstimate.totalPrice * 0.05).toFixed(2)}</strong>
                      </div>
                    )}

                    {couponValidation && couponValidation.isValid && couponValidation.discountAmount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#16A34A', background: '#DCFCE7', padding: '6px 10px', borderRadius: '8px' }}>
                        <span>Coupon Discount ({couponValidation.couponCode})</span>
                        <strong>-₹{Math.round(couponValidation.discountAmount)}</strong>
                      </div>
                    )}

                    <div style={{ borderTop: '2px dashed #E2E8F0', marginTop: '0.5rem', paddingTop: '1rem' }}>
                      {(couponValidation && couponValidation.isValid && couponValidation.discountAmount > 0) || form.isScheduled ? (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748B', marginBottom: '0.75rem' }}>
                            <span>Subtotal</span>
                            <span style={{ textDecoration: 'line-through', color: '#94A3B8' }}>₹{fareEstimate.totalPrice}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <div>
                              <div style={{ fontSize: '0.75rem', color: '#16A34A', textTransform: 'uppercase', fontWeight: '700' }}>💰 Final Price After Discount</div>
                              <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Discounts applied successfully</div>
                            </div>
                            <div style={{ fontSize: '2rem', fontWeight: '800', color: '#16A34A' }}>
                              ₹{(fareEstimate.totalPrice - (form.isScheduled ? fareEstimate.totalPrice * 0.05 : 0) - (couponValidation?.discountAmount || 0)).toFixed(2)}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', fontWeight: '700' }}>Total Estimated Fare</div>
                            <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>All intra-city taxes included</div>
                          </div>
                          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--navy)' }}>
                            ₹{fareEstimate.totalPrice}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94A3B8', fontSize: '0.85rem' }}>
                    Enter weight and distance to calculate dynamic pricing.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '0.95rem',
                    borderRadius: '12px',
                    fontSize: '1rem',
                    fontWeight: '700',
                    marginTop: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {loading ? (
                    <span className="spinner" style={{ width: 20, height: 20, borderTopColor: '#FFF' }} />
                  ) : (
                    <>
                      Confirm & Book Dispatch
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem', fontSize: '0.75rem', color: '#64748B' }}>
                  <ShieldAlert size={14} /> 100% Secure & Insured Transit
                </div>
              </div>
            </div>

          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
