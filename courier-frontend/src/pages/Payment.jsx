import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';
import { 
  CreditCard, 
  Banknote, 
  ShieldCheck, 
  Lock, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  Package, 
  MapPin, 
  Clock,
  ArrowRight
} from 'lucide-react';

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [razorpayKey, setRazorpayKey] = useState('');

  const booking = location.state?.booking;
  const price = location.state?.price;
  const discountAmount = location.state?.discountAmount || 0;

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    api.get('/payment/razorpay-key')
      .then(res => setRazorpayKey(res.data.key))
      .catch(err => console.error('Failed to fetch Razorpay key:', err));

    return () => {
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, []);

  if (!booking || !price || price === 0) {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: '520px', margin: '3rem auto', textAlign: 'center' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '3rem 2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <AlertCircle size={32} />
            </div>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>No Active Booking Found</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
              Please initiate a courier booking request first before checking out.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/book')} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowLeft size={16} /> Go to Courier Booking
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handleRazorpayPayment = async () => {
    setLoading(true);
    setError('');

    try {
      const orderRes = await api.post('/payment/create-order', {
        amount: Math.round(price * 100),
        currency: 'INR',
        bookingId: booking.trackingId,
        description: `Intercity Booking - ${booking.trackingId}`
      });

      const { orderId, keyId } = orderRes.data;
      if (!orderId) throw new Error('Failed to create payment order');

      const options = {
        key: keyId || razorpayKey,
        amount: Math.round(price * 100),
        currency: 'INR',
        name: 'Intercity Logistics',
        description: `Booking #${booking.trackingId}`,
        order_id: orderId,
        prefill: {
          name: booking.receiverName || '',
        },
        theme: { color: '#F97316' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId: booking.trackingId
            });

            if (verifyRes.data.success) {
              navigate('/payment-success', {
                state: {
                  booking,
                  paymentId: response.razorpay_payment_id,
                  amount: price,
                  paymentMethod: 'Razorpay / UPI'
                }
              });
            } else {
              setError('Payment verification failed. Please contact support.');
            }
          } catch {
            setError('Payment verification failed on the server.');
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setError(`Payment failed: ${response.error.description}`);
        setLoading(false);
      });
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Payment initiation failed.');
      setLoading(false);
    }
  };

  const handleCodPayment = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/payment/cod', {
        bookingId: booking.trackingId,
        amount: price
      });

      if (res.data.success) {
        navigate('/payment-success', {
          state: {
            booking,
            paymentId: `COD-${Date.now().toString().slice(-6)}`,
            amount: price,
            paymentMethod: 'Cash on Delivery (COD)'
          }
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to select Cash on Delivery.');
    } finally {
      setLoading(false);
    }
  };

  const handleProceed = () => {
    if (paymentMethod === 'razorpay') {
      handleRazorpayPayment();
    } else {
      handleCodPayment();
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '980px', margin: '0 auto' }}>
        
        {/* HEADER */}
        <div style={{ marginBottom: '2rem' }}>
          <button 
            onClick={() => navigate(-1)} 
            style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#64748B', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.75rem' }}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.35rem' }}>
            Checkout & Confirmation
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Choose your preferred payment method to confirm dispatch for shipment <strong>{booking.trackingId}</strong>.
          </p>
        </div>

        {error && (
          <div style={{ padding: '1rem 1.25rem', background: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: '12px', color: '#B91C1C', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.75rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '2rem', alignItems: 'start' }}>
          
          {/* LEFT: PAYMENT METHOD SELECTOR */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.25rem' }}>
                Select Payment Mode
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                
                {/* 1. RAZORPAY / ONLINE */}
                <div 
                  onClick={() => setPaymentMethod('razorpay')}
                  style={{
                    border: paymentMethod === 'razorpay' ? '2px solid var(--primary)' : '1px solid #E2E8F0',
                    background: paymentMethod === 'razorpay' ? 'var(--primary-subtle)' : '#FFFFFF',
                    borderRadius: '14px',
                    padding: '1.25rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: '12px', background: paymentMethod === 'razorpay' ? 'var(--primary)' : '#F1F5F9', color: paymentMethod === 'razorpay' ? '#FFFFFF' : '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CreditCard size={22} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '1rem', fontWeight: '700', color: paymentMethod === 'razorpay' ? 'var(--primary)' : 'var(--navy)' }}>
                        Instant Online Payment
                      </span>
                      <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '10px', background: '#DCFCE7', color: '#166534', fontWeight: '700' }}>
                        Recommended
                      </span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '3px 0 0' }}>
                      UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, Net Banking
                    </p>
                  </div>
                </div>

                {/* 2. CASH ON DELIVERY */}
                <div 
                  onClick={() => setPaymentMethod('cod')}
                  style={{
                    border: paymentMethod === 'cod' ? '2px solid var(--primary)' : '1px solid #E2E8F0',
                    background: paymentMethod === 'cod' ? 'var(--primary-subtle)' : '#FFFFFF',
                    borderRadius: '14px',
                    padding: '1.25rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: '12px', background: paymentMethod === 'cod' ? 'var(--primary)' : '#F1F5F9', color: paymentMethod === 'cod' ? '#FFFFFF' : '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Banknote size={22} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '1rem', fontWeight: '700', color: paymentMethod === 'cod' ? 'var(--primary)' : 'var(--navy)' }}>
                      Cash on Delivery (COD)
                    </span>
                    <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '3px 0 0' }}>
                      Pay directly to our delivery partner upon parcel handover
                    </p>
                  </div>
                </div>

              </div>

              {/* SECURITY NOTE */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '1rem', background: '#F8FAFC', borderRadius: '12px', marginTop: '1.5rem', border: '1px solid #E2E8F0' }}>
                <Lock size={16} style={{ color: '#16A34A', flexShrink: 0 }} />
                <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                  256-bit encrypted checkout powered by Razorpay. Zero hidden charges.
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: ORDER SUMMARY */}
          <div>
            <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.25rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.75rem' }}>
                Shipment Summary
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: '#64748B' }}>Tracking ID</span>
                  <strong style={{ fontFamily: 'monospace', color: 'var(--primary)' }}>{booking.trackingId}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: '#64748B' }}>Recipient</span>
                  <strong style={{ color: 'var(--navy)' }}>{booking.receiverName}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: '#64748B' }}>Destination</span>
                  <span style={{ color: 'var(--navy)', fontWeight: '500', maxWidth: '170px', textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {booking.destination}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: '#64748B' }}>Package Spec</span>
                  <span style={{ color: 'var(--navy)' }}>{booking.weight} kg • {booking.parcelType}</span>
                </div>

                <div style={{ borderTop: '1px dashed #E2E8F0', paddingTop: '1rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: '#64748B' }}>Original Fare</span>
                    <span style={{ color: 'var(--navy)', fontWeight: '600' }}>₹{(price + discountAmount).toFixed(2)}</span>
                  </div>
                  
                  {discountAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#16A34A', fontWeight: '600' }}>
                      <span>Coupon Discount</span>
                      <span>-₹{discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: '0.65rem', borderTop: discountAmount > 0 ? '1px solid #E2E8F0' : 'none' }}>
                    <span style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--navy)' }}>Amount Payable</span>
                    <span style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)' }}>
                      ₹{price.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleProceed}
                disabled={loading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  borderRadius: '12px',
                  fontWeight: '700',
                  fontSize: '0.95rem',
                  marginTop: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                {loading ? (
                  <span className="spinner" style={{ width: 18, height: 18, borderTopColor: '#FFF' }} />
                ) : (
                  <>
                    {paymentMethod === 'razorpay' ? `Pay ₹${price} Now` : 'Confirm Cash on Delivery'}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}
