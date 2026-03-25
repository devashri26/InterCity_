import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { FaCheckCircle, FaArrowRight, FaDownload, FaHome } from 'react-icons/fa';

export default function PaymentSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const booking = location.state?.booking;
  const paymentId = location.state?.paymentId;
  const paymentMethod = location.state?.paymentMethod;
  const amount = location.state?.amount;

  if (!booking) {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: '550px', margin: '0 auto', padding: '3rem 2rem', textAlign: 'center' }}>
          <div className="card">
            <div style={{ fontSize: '3rem', marginBottom: '1rem', color: '#EF4444' }}>⚠️</div>
            <h2 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Invalid Request</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
              No payment details found.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              <FaHome /> Go to Dashboard
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handleDownloadReceipt = () => {
    // Generate and download receipt
    const receiptContent = `
INTER-CITY COURIER MANAGEMENT SYSTEM
Payment Receipt

Booking Details:
- Tracking ID: ${booking.trackingId}
- Receiver: ${booking.receiverName}
- Phone: ${booking.receiverPhone}
- Pickup: ${booking.pickupAddress}
- Destination: ${booking.destination}
- Weight: ${booking.weight} kg
- Parcel Type: ${booking.parcelType}

Payment Details:
- Amount: ₹${amount}
- Payment Method: ${paymentMethod || 'Online Payment'}
${paymentId ? `- Payment ID: ${paymentId}` : ''}
- Date: ${new Date().toLocaleString()}

Status: PAID ✓

Thank you for using Inter-City Courier!
    `;

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(receiptContent));
    element.setAttribute('download', `receipt-${booking.trackingId}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '5rem', marginBottom: '1rem', color: 'var(--secondary)' }}>
            <FaCheckCircle />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Payment Successful!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
            Your courier booking has been confirmed
          </p>
        </div>

        {/* Booking Confirmation Card */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)', fontSize: '16px', fontWeight: '600' }}>
            Booking Confirmation
          </h3>

          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Tracking ID:</span>
              <span style={{ fontWeight: '700', color: 'var(--primary)', fontFamily: 'monospace', fontSize: '16px' }}>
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
              <span style={{ color: 'var(--text-secondary)' }}>Phone:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {booking.receiverPhone}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Pickup Address:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)', textAlign: 'right', maxWidth: '50%' }}>
                {booking.pickupAddress}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Destination:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)', textAlign: 'right', maxWidth: '50%' }}>
                {booking.destination}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Weight:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {booking.weight} kg
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Parcel Type:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {booking.parcelType}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Total Amount Paid:</span>
              <span style={{ fontSize: '20px', fontWeight: '700', color: 'var(--secondary)' }}>
                ₹{amount}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Details Card */}
        <div className="card" style={{ marginBottom: '1.5rem', background: 'rgba(124, 58, 237, 0.05)', border: '1px solid rgba(124, 58, 237, 0.2)' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '14px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Payment Details
          </h3>

          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Payment Method:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}
              </span>
            </div>

            {paymentId && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Payment ID:</span>
                <span style={{ fontWeight: '600', color: 'var(--primary)', fontFamily: 'monospace', fontSize: '12px' }}>
                  {paymentId}
                </span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Date & Time:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {new Date().toLocaleString()}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Status:</span>
              <span style={{ fontWeight: '600', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaCheckCircle /> Paid
              </span>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div style={{ 
          background: 'rgba(59, 130, 246, 0.08)', 
          border: '1px solid rgba(59, 130, 246, 0.2)',
          borderRadius: '10px',
          padding: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            <strong style={{ color: 'var(--text-primary)' }}>What's Next?</strong>
            <ul style={{ marginTop: '0.5rem', marginLeft: '1.5rem' }}>
              <li>Your parcel will be picked up within 24 hours</li>
              <li>You'll receive SMS updates on your phone</li>
              <li>Track your parcel anytime using the tracking ID</li>
              <li>Estimated delivery: 3-5 business days</li>
            </ul>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-secondary btn-lg"
            style={{ flex: 1, minWidth: '200px' }}
            onClick={handleDownloadReceipt}
          >
            <FaDownload /> Download Receipt
          </button>
          <button 
            className="btn btn-primary btn-lg"
            style={{ flex: 1, minWidth: '200px' }}
            onClick={() => navigate(`/track?id=${booking.trackingId}`)}
          >
            <FaArrowRight /> Track Parcel
          </button>
          <button 
            className="btn btn-secondary btn-lg"
            style={{ flex: 1, minWidth: '200px' }}
            onClick={() => navigate('/dashboard')}
          >
            <FaHome /> Go to Dashboard
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
