import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { FaRupeeSign, FaCheckCircle, FaQrcode, FaArrowLeft, FaCopy, FaCheck } from 'react-icons/fa';

export default function UPIPayment() {
  const location = useLocation();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  
  // Get booking details from location state
  const booking = location.state?.booking;
  const price = location.state?.price;

  if (!booking || !price) {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: '550px', margin: '0 auto', padding: '3rem 2rem', textAlign: 'center' }}>
          <div className="card">
            <div style={{ fontSize: '3rem', marginBottom: '1rem', color: '#EF4444' }}>⚠️</div>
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

  // Generate UPI string
  const upiId = 'courier@upi'; // Replace with your actual UPI ID
  const upiString = `upi://pay?pa=${upiId}&pn=InterCityCourier&am=${price}&tn=Booking%20${booking.trackingId}`;
  
  // Generate QR code URL (using QR server API)
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiString)}`;

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaymentConfirmed = async () => {
    try {
      // Record payment in backend
      const response = await fetch('/api/payment/upi/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking.courierId,
          amount: price,
          upiId: upiId,
          transactionId: 'UPI_' + Date.now()
        })
      });

      const data = await response.json();
      
      if (data.success) {
        navigate('/payment-success', { 
          state: { 
            booking, 
            paymentMethod: 'UPI',
            amount: price,
            paymentId: 'UPI_' + Date.now()
          } 
        });
      }
    } catch (err) {
      console.error('Error confirming payment:', err);
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
        <div className="page-header">
          <h1><FaRupeeSign /> UPI Payment</h1>
          <p>Scan QR code or use UPI ID to pay</p>
        </div>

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
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '16px', fontWeight: '600' }}>Total Amount:</span>
              <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary)' }}>
                ₹{price}
              </span>
            </div>
          </div>
        </div>

        {/* QR Code Section */}
        <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontSize: '16px', fontWeight: '600' }}>
            <FaQrcode /> Scan QR Code
          </h3>
          
          <div style={{ 
            background: 'white', 
            padding: '1.5rem', 
            borderRadius: '12px', 
            display: 'inline-block',
            marginBottom: '1.5rem'
          }}>
            <img 
              src={qrCodeUrl} 
              alt="UPI QR Code" 
              style={{ width: '300px', height: '300px' }}
            />
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '1rem' }}>
            Open your UPI app and scan this QR code to pay ₹{price}
          </p>
        </div>

        {/* UPI ID Section */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontSize: '16px', fontWeight: '600' }}>
            Or Use UPI ID
          </h3>

          <div style={{
            background: 'rgba(124, 58, 237, 0.08)',
            border: '1px solid rgba(124, 58, 237, 0.2)',
            borderRadius: '10px',
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                UPI ID
              </div>
              <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--primary)', fontFamily: 'monospace' }}>
                {upiId}
              </div>
            </div>
            <button 
              className="btn btn-secondary"
              onClick={handleCopyUPI}
              style={{ minWidth: '100px' }}
            >
              {copied ? <><FaCheck /> Copied</> : <><FaCopy /> Copy</>}
            </button>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
            Copy the UPI ID and paste it in your UPI app to send payment
          </p>
        </div>

        {/* Instructions */}
        <div style={{ 
          background: 'rgba(59, 130, 246, 0.08)', 
          border: '1px solid rgba(59, 130, 246, 0.2)',
          borderRadius: '10px',
          padding: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
            How to Pay:
          </div>
          <ol style={{ color: 'var(--text-secondary)', fontSize: '14px', marginLeft: '1.5rem', lineHeight: '1.8' }}>
            <li>Open your UPI app (Google Pay, PhonePe, BHIM, etc.)</li>
            <li>Scan the QR code above, OR</li>
            <li>Enter the UPI ID: {upiId}</li>
            <li>Enter amount: ₹{price}</li>
            <li>Enter your UPI PIN to complete payment</li>
            <li>Wait for payment confirmation in your UPI app</li>
            <li>Return to this page and click "Payment Confirmed"</li>
          </ol>
        </div>

        {/* Payment Confirmation Info */}
        <div style={{ 
          background: 'rgba(245, 158, 11, 0.08)', 
          border: '1px solid rgba(245, 158, 11, 0.2)',
          borderRadius: '10px',
          padding: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
            ℹ️ How Confirmation Works:
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.8' }}>
            <p style={{ marginBottom: '0.5rem' }}>
              <strong>Step 1:</strong> You scan the QR code and complete payment in your UPI app
            </p>
            <p style={{ marginBottom: '0.5rem' }}>
              <strong>Step 2:</strong> Your UPI app shows "Payment Successful" or "Amount Transferred"
            </p>
            <p style={{ marginBottom: '0.5rem' }}>
              <strong>Step 3:</strong> Money is deducted from your account and sent to our UPI ID
            </p>
            <p style={{ marginBottom: '0.5rem' }}>
              <strong>Step 4:</strong> Click "Payment Confirmed" button below to confirm the payment
            </p>
            <p>
              <strong>Step 5:</strong> Our system records the payment and activates your booking
            </p>
          </div>
        </div>

        {/* Payment Confirmation */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-primary btn-lg"
            style={{ flex: 1, minWidth: '200px' }}
            onClick={handlePaymentConfirmed}
          >
            <FaCheckCircle /> Payment Confirmed
          </button>
          <button 
            className="btn btn-secondary btn-lg"
            style={{ flex: 1, minWidth: '200px' }}
            onClick={() => navigate(-1)}
          >
            <FaArrowLeft /> Back
          </button>
        </div>

        {/* Security Info */}
        <div style={{ 
          background: 'rgba(16, 185, 129, 0.08)', 
          border: '1px solid rgba(16, 185, 129, 0.2)',
          borderRadius: '10px',
          padding: '1rem',
          marginTop: '1.5rem',
          fontSize: '12px',
          color: 'var(--text-secondary)'
        }}>
          ✓ Direct UPI payment - No intermediary
          <br/>
          ✓ Secure and instant
          <br/>
          ✓ Works with all UPI apps
        </div>
      </div>
    </DashboardLayout>
  );
}
