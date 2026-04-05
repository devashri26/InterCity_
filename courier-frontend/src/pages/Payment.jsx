import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';
import { FaRupeeSign, FaLock, FaArrowLeft, FaCreditCard, FaMoneyBillWave } from 'react-icons/fa';

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [razorpayKey, setRazorpayKey] = useState('');

  const booking = location.state?.booking;
  const price = location.state?.price;

  useEffect(() => {
    // Load Razorpay checkout script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    // Fetch public key from backend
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
        <div style={{ maxWidth: '550px', margin: '0 auto', padding: '3rem 2rem', textAlign: 'center' }}>
          <div className="card">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
            <h2 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Invalid Payment Request</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
              No booking details found. Please book a courier first.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/book')}>
              <FaArrowLeft /> Back to Booking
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
      // Step 1: Create order on backend
      const orderRes = await api.post('/payment/create-order', {
        amount: Math.round(price * 100), // paise
        currency: 'INR',
        bookingId: booking.trackingId,
        description: `Courier Booking - ${booking.trackingId}`
      });

      const { orderId, keyId } = orderRes.data;

      if (!orderId) throw new Error('Failed to create payment order');

      // Step 2: Open Razorpay checkout popup
      const options = {
        key: keyId || razorpayKey,
        amount: Math.round(price * 100),
        currency: 'INR',
        name: 'Courier Management System',
        description: `Booking #${booking.trackingId}`,
        order_id: orderId,
        prefill: {
          name: booking.receiverName || '',
        },
        theme: { color: '#7C3AED' },
        handler: async (response) => {
          // Step 3: Verify payment on backend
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
                  paymentMethod: 'Razorpay'
                }
              });
            } else {
              setError('Payment verification failed. Please contact support.');
            }
          } catch (err) {
            setError(err.response?.data?.error || 'Payment verification failed');
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError('Payment cancelled.');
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
      console.error('Razorpay error:', err);
      setError(err.response?.data?.error || err.message || 'Payment failed');
      setLoading(false);
    }
  };

  const handleCODPayment = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/payment/cod', {
        bookingId: booking.trackingId,
        amount: price
      });
      if (res.data.success) {
        navigate('/payment-success', {
          state: { booking, paymentMethod: 'COD', amount: price }
        });
      } else {
        setError('Failed to process COD payment');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'COD payment error');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = () => {
    if (paymentMethod === 'razorpay') handleRazorpayPayment();
    else handleCODPayment();
  };


  return (
    <DashboardLayout>
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
        <div className="page-header">
          <h1><FaRupeeSign /> Payment</h1>
          <p>Complete your booking payment</p>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        {/* Order Summary */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontSize: '16px', fontWeight: '600' }}>
            Order Summary
          </h3>
          <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
            {[
              { label: 'Tracking ID', value: booking.trackingId, mono: true },
              { label: 'Receiver', value: booking.receiverName },
              { label: 'Destination', value: booking.destination },
              { label: 'Weight', value: `${booking.weight} kg` },
            ].map(({ label, value, mono }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{label}:</span>
                <span style={{ fontWeight: '600', color: mono ? 'var(--primary)' : 'var(--text-primary)', fontFamily: mono ? 'monospace' : 'inherit' }}>
                  {value}
                </span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '16px', fontWeight: '600' }}>Total Amount:</span>
              <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary)' }}>₹{price}</span>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontSize: '16px', fontWeight: '600' }}>
            Select Payment Method
          </h3>

          {[
            {
              id: 'razorpay',
              icon: <FaCreditCard style={{ marginRight: '0.5rem' }} />,
              emoji: '💳',
              title: 'Pay Online (Razorpay)',
              subtitle: 'UPI, Credit/Debit Card, Net Banking, Wallet'
            },
            {
              id: 'cod',
              icon: <FaMoneyBillWave style={{ marginRight: '0.5rem' }} />,
              emoji: '💵',
              title: 'Cash on Delivery',
              subtitle: 'Pay when parcel is delivered'
            }
          ].map(({ id, icon, emoji, title, subtitle }) => (
            <div
              key={id}
              style={{
                border: paymentMethod === id ? '2px solid var(--primary)' : '1px solid var(--border)',
                borderRadius: '10px',
                padding: '1.25rem',
                marginBottom: '1rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                backgroundColor: paymentMethod === id ? 'rgba(124, 58, 237, 0.05)' : 'transparent'
              }}
              onClick={() => setPaymentMethod(id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <input type="radio" checked={paymentMethod === id} onChange={() => setPaymentMethod(id)} style={{ cursor: 'pointer' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                    {icon}{title}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{subtitle}</div>
                </div>
                <div style={{ fontSize: '20px' }}>{emoji}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Security note */}
        <div style={{
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.2)',
          borderRadius: '10px',
          padding: '1rem',
          marginBottom: '1.5rem',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'flex-start'
        }}>
          <FaLock style={{ color: 'var(--secondary)', marginTop: '0.25rem', fontSize: '18px' }} />
          <div>
            <div style={{ fontWeight: '600', color: 'var(--secondary)', marginBottom: '0.25rem' }}>Secure Payment</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {paymentMethod === 'razorpay'
                ? 'Powered by Razorpay. Pay via UPI, card, net banking or wallet. We never store your card details.'
                : 'Pay safely when your parcel is delivered to your doorstep.'}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary btn-lg"
            style={{ flex: 1, minWidth: '200px' }}
            disabled={loading}
            onClick={handlePayment}
          >
            {loading ? 'Processing...' : (
              <><FaRupeeSign /> {paymentMethod === 'razorpay' ? `Pay ₹${price}` : 'Confirm COD'}</>
            )}
          </button>
          <button
            className="btn btn-secondary btn-lg"
            style={{ flex: 1, minWidth: '200px' }}
            onClick={() => navigate(-1)}
            disabled={loading}
          >
            <FaArrowLeft /> Back
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
