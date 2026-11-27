import { useLocation, useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { 
  CheckCircle2, 
  ArrowRight, 
  Download, 
  Package, 
  MapPin, 
  Home, 
  Navigation,
  FileText,
  Sparkles
} from 'lucide-react';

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
        <div style={{ maxWidth: '520px', margin: '3rem auto', textAlign: 'center' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '3rem 2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>No Payment Session</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
              No active payment record found. Please check your order history.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handleDownloadReceipt = () => {
    const receiptContent = `
========================================
       INTERCITY EXPRESS LOGISTICS
          OFFICIAL PAYMENT RECEIPT
========================================

Shipment Details:
----------------------------------------
- Tracking ID:   ${booking.trackingId}
- Receiver:      ${booking.receiverName}
- Phone:         ${booking.receiverPhone || 'N/A'}
- Pickup:        ${booking.pickupAddress}
- Destination:   ${booking.destination}
- Weight:        ${booking.weight} kg
- Category:      ${booking.parcelType}
- Speed Tier:    ${booking.deliverySpeed || 'STANDARD'}

Payment Record:
----------------------------------------
- Total Paid:    ₹${amount}
- Payment Mode:  ${paymentMethod || 'Online'}
- Transaction:   ${paymentId || 'VERIFIED'}
- Date & Time:   ${new Date().toLocaleString('en-IN')}
- Status:        PAID & CONFIRMED [SUCCESS]

Thank you for shipping with Intercity!
For live tracking, visit: http://localhost:5173/track?id=${booking.trackingId}
========================================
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
      <div style={{ maxWidth: '620px', margin: '1.5rem auto', padding: '1rem' }}>
        
        {/* CELEBRATION HEADER */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', boxShadow: '0 8px 24px rgba(22, 163, 74, 0.15)' }}>
            <CheckCircle2 size={46} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.4rem' }}>
            Payment Successful!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Your dispatch order is locked and our dispatch engine is assigning the nearest delivery partner.
          </p>
        </div>

        {/* RECEIPT SUMMARY CARD */}
        <div style={{ background: '#FFFFFF', borderRadius: '20px', padding: '2rem', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-md)', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F5F9', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Tracking ID</div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'monospace', color: 'var(--primary)', marginTop: '2px' }}>
                {booking.trackingId}
              </div>
            </div>
            <span style={{ fontSize: '0.8rem', padding: '4px 12px', borderRadius: '20px', background: '#DCFCE7', color: '#166534', fontWeight: '700' }}>
              Paid Confirmed
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: '#64748B' }}>Recipient</span>
              <strong style={{ color: 'var(--navy)' }}>{booking.receiverName}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: '#64748B' }}>Destination</span>
              <span style={{ color: 'var(--navy)', fontWeight: '500', maxWidth: '240px', textAlign: 'right' }}>{booking.destination}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: '#64748B' }}>Payment Method</span>
              <span style={{ color: 'var(--navy)', fontWeight: '600' }}>{paymentMethod || 'Online Payment'}</span>
            </div>

            {paymentId && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: '#64748B' }}>Transaction ID</span>
                <span style={{ fontFamily: 'monospace', color: '#64748B', fontSize: '0.8rem' }}>{paymentId}</span>
              </div>
            )}

            <div style={{ borderTop: '1px dashed #E2E8F0', paddingTop: '1rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--navy)' }}>Total Paid</span>
              <span style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)' }}>₹{amount}</span>
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <Link
            to={`/track?id=${booking.trackingId}`}
            className="btn btn-primary"
            style={{
              padding: '0.9rem',
              borderRadius: '12px',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              textDecoration: 'none'
            }}
          >
            <Navigation size={18} />
            Track This Shipment Live
            <ArrowRight size={18} />
          </Link>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={handleDownloadReceipt}
              className="btn btn-secondary"
              style={{
                flex: 1,
                padding: '0.8rem',
                borderRadius: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
            >
              <Download size={16} /> Download Receipt
            </button>

            <Link
              to="/dashboard"
              className="btn btn-ghost"
              style={{
                flex: 1,
                padding: '0.8rem',
                borderRadius: '12px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                textDecoration: 'none'
              }}
            >
              <Home size={16} /> Back to Dashboard
            </Link>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
