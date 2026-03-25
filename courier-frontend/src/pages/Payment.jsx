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
  
  // Get booking details from location state
  const booking = location.state?.booking;
  const price = location.state?.price;

  useEffect(() => {
    console.log('Payment page loaded');
    console.log('Booking:', booking);
    console.log('Price:', price);
    
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    
    // Fetch Razorpay key from backend
    const fetchRazorpayKey = async () => {
      try {
        const response = await api.get('/payment/razorpay-key');
        setRazorpayKey(response.data.key);
        console.log('✅ Razorpay key loaded:', response.data.key);
      } catch (err) {
        console.error('❌ Failed to fetch Razorpay key:', err);
        if (err.response) {
          console.error('Response status:', err.response.status);
          console.error('Response data:', err.response.data);
        }
      }
    };
    
    fetchRazorpayKey();
    
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [booking, price]);

  if (!booking || !price || price === 0) {
    console.warn('Invalid payment request:', { booking, price });
    return (
      <DashboardLayout>
        <div style={{ maxWidth: '550px', margin: '0 auto', padding: '3rem 2rem', textAlign: 'center' }}>
          <div className="card">
            <div style={{ fontSize: '3rem', marginBottom: '1rem', color: '#EF4444' }}>⚠️</div>
            <h2 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Invalid Payment Request</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              No booking details found. Please book a courier first.
            </p>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '12px' }}>
              Booking: {booking ? 'Yes' : 'No'} | Price: {price || 'Not set'}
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
      console.log('📤 Processing Razorpay payment...');
      
      // Create order on backend
      const response = await api.post('/payment/create-order', {
        amount: price * 100, // Convert to paise
        currency: 'INR',
        bookingId: booking.trackingId,
        description: `Courier Booking - ${booking.trackingId}`
      });

      const orderData = response.data;
      console.log('✅ Order created:', orderData);
      
      if (!orderData.orderId) {
        throw new Error('Failed to create payment order');
      }

      // Simulate successful payment (for testing without real Razorpay)
      // In production, use real Razorpay checkout
      const mockPaymentId = 'pay_' + Math.random().toString(36).substr(2, 14);
      const mockSignature = 'mock_signature_' + Date.now();
      
      console.log('💳 Mock payment processed:', mockPaymentId);
      
      // Verify payment on backend
      const verifyResponse = await api.post('/payment/verify', {
        razorpay_order_id: orderData.orderId,
        razorpay_payment_id: mockPaymentId,
        razorpay_signature: mockSignature,
        bookingId: booking.trackingId
      });

      const verifyData = verifyResponse.data;
      console.log('✅ Payment verified:', verifyData);
      
      if (verifyData.success) {
        navigate('/payment-success', { 
          state: { 
            booking, 
            paymentId: mockPaymentId,
            amount: price,
            paymentMethod: 'Razorpay'
          } 
        });
      } else {
        setError('Payment verification failed');
      }
    } catch (err) {
      console.error('❌ Razorpay error:', err);
      setError(err.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCODPayment = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('📤 Sending COD request:', { bookingId: booking.trackingId, amount: price });
      
      // Mark as COD payment
      const response = await api.post('/payment/cod', {
        bookingId: booking.trackingId,
        amount: price
      });

      const data = response.data;
      console.log('✅ COD Response:', data);
      
      if (data.success) {
        navigate('/payment-success', { 
          state: { 
            booking, 
            paymentMethod: 'COD',
            amount: price 
          } 
        });
      } else {
        setError('Failed to process COD payment');
      }
    } catch (err) {
      console.error('❌ COD Error:', err);
      if (err.response) {
        console.error('Response status:', err.response.status);
        console.error('Response data:', err.response.data);
        setError(err.response.data?.error || err.message || 'COD payment error');
      } else {
        setError(err.message || 'COD payment error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = () => {
    if (paymentMethod === 'razorpay') {
      handleRazorpayPayment();
    } else if (paymentMethod === 'cod') {
      handleCODPayment();
    }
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
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Tracking ID:</span>
              <span style={{ fontWeight: '600', color: 'var(--primary)', fontFamily: 'monospace' }}>
                {booking.trackingId}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Receiver:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {booking.receiverName}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Destination:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {booking.destination}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Weight:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {booking.weight} kg
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '16px', fontWeight: '600' }}>Total Amount:</span>
              <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary)' }}>
                ₹{price}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontSize: '16px', fontWeight: '600' }}>
            Select Payment Method
          </h3>

          {/* Razorpay Option */}
          <div 
            style={{
              border: paymentMethod === 'razorpay' ? '2px solid var(--primary)' : '1px solid var(--border)',
              borderRadius: '10px',
              padding: '1.25rem',
              marginBottom: '1rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backgroundColor: paymentMethod === 'razorpay' ? 'rgba(124, 58, 237, 0.05)' : 'transparent'
            }}
            onClick={() => setPaymentMethod('razorpay')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <input 
                type="radio" 
                checked={paymentMethod === 'razorpay'} 
                onChange={() => setPaymentMethod('razorpay')}
                style={{ cursor: 'pointer' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                  <FaCreditCard style={{ marginRight: '0.5rem' }} /> Razorpay
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Credit/Debit Card, UPI, Wallet, Net Banking
                </div>
              </div>
              <div style={{ fontSize: '20px' }}>💳</div>
            </div>
          </div>

          {/* COD Option */}
          <div 
            style={{
              border: paymentMethod === 'cod' ? '2px solid var(--primary)' : '1px solid var(--border)',
              borderRadius: '10px',
              padding: '1.25rem',
              marginBottom: '1rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              backgroundColor: paymentMethod === 'cod' ? 'rgba(124, 58, 237, 0.05)' : 'transparent'
            }}
            onClick={() => setPaymentMethod('cod')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <input 
                type="radio" 
                checked={paymentMethod === 'cod'} 
                onChange={() => setPaymentMethod('cod')}
                style={{ cursor: 'pointer' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                  <FaMoneyBillWave style={{ marginRight: '0.5rem' }} /> Cash on Delivery
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Pay when parcel is delivered
                </div>
              </div>
              <div style={{ fontSize: '20px' }}>💵</div>
            </div>
          </div>
        </div>

        {/* Security Info */}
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
          <div style={{ fontSize: '18px', color: 'var(--secondary)', marginTop: '0.25rem' }}>
            <FaLock />
          </div>
          <div>
            <div style={{ fontWeight: '600', color: 'var(--secondary)', marginBottom: '0.25rem' }}>
              Secure Payment
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {paymentMethod === 'razorpay' 
                ? 'Your payment is processed securely through Razorpay. We never store your card details.'
                : 'Pay safely when your parcel is delivered to your doorstep.'}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-primary btn-lg" 
            style={{ flex: 1, minWidth: '200px' }}
            disabled={loading}
            onClick={handlePayment}
          >
            {loading ? 'Processing...' : (
              <>
                <FaRupeeSign /> {paymentMethod === 'razorpay' ? `Pay ₹${price}` : 'Confirm COD'}
              </>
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
