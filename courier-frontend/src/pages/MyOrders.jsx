import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courierAPI, bookingAcceptanceAPI } from '../api/services';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import BookingCountdown from '../components/BookingCountdown';
import CancellationDialog from '../components/CancellationDialog';
import BookingStatusNotification from '../components/BookingStatusNotification';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Inbox, 
  Search, 
  Navigation, 
  Calendar, 
  MapPin, 
  ArrowRight,
  Filter,
  Copy,
  Check,
  Star,
  Download,
  RotateCcw,
  XCircle,
  RefreshCw
} from 'lucide-react';

const FILTERS = [
  { id: 'ALL', label: 'All Orders' },
  { id: 'BOOKED', label: 'Pending Pickup' },
  { id: 'IN_TRANSIT', label: 'In Transit' },
  { id: 'DELIVERED', label: 'Delivered' }
];

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [ratingModal, setRatingModal] = useState(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRatings, setSubmittedRatings] = useState({});
  const [loadingRatings, setLoadingRatings] = useState(false);
  const [returnModal, setReturnModal] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnNotes, setReturnNotes] = useState('');
  const [returnPickupAddr, setReturnPickupAddr] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);
  const [msg, setMsg] = useState(null);
  
  // C15. Booking Acceptance & Cancellation State
  const [cancellationModal, setCancellationModal] = useState(null);
  const [cancellationFee, setCancellationFee] = useState(0);
  const [cancellationLoading, setCancellationLoading] = useState(false);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  useEffect(() => {
    courierAPI.getMy()
      .then(({ data }) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false));
    
    // Load customer's submitted ratings
    loadCustomerRatings();
  }, []);

  const loadCustomerRatings = async () => {
    setLoadingRatings(true);
    try {
      const response = await fetch('http://localhost:8080/api/ratings/my-ratings', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Create a map of courier_id -> rating for easy lookup
        const ratingMap = {};
        if (Array.isArray(data)) {
          data.forEach(r => {
            ratingMap[r.courierId] = r;
          });
        }
        setSubmittedRatings(ratingMap);
      }
    } catch (e) {
      console.error('Error loading customer ratings:', e);
    } finally {
      setLoadingRatings(false);
    }
  };

  const handleCopy = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSubmitRating = async () => {
    if (rating === 0) return;
    setSubmitting(true);
    try {
      const response = await fetch('http://localhost:8080/api/ratings/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          courierId: ratingModal.courierId,
          agentRating: rating,
          deliveryRating: rating,
          review: review
        })
      });
      
      if (response.ok) {
        alert('Rating submitted successfully!');
        setRatingModal(null);
        setRating(0);
        setReview('');
        // Reload ratings to show newly submitted one
        loadCustomerRatings();
      } else {
        const error = await response.json();
        alert(`Failed to submit rating: ${error.message || 'Unknown error'}`);
      }
    } catch (err) {
      alert('Failed to submit rating: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReturn = async () => {
    if (!returnReason || !returnPickupAddr) {
      setMsg({ type: 'error', text: 'Please fill required fields' });
      return;
    }
    setSubmittingReturn(true);
    try {
      const response = await fetch('http://localhost:8080/api/returns/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          trackingId: returnModal.trackingId,
          returnReason,
          returnNotes,
          returnPickupAddress: returnPickupAddr
        })
      });

      if (response.ok) {
        const result = await response.json();
        setMsg({ type: 'success', text: 'Return request submitted! We will contact you soon.' });
        setReturnModal(null);
        setReturnReason('');
        setReturnNotes('');
        setReturnPickupAddr('');
        setTimeout(() => setMsg(null), 3000);
      } else {
        const error = await response.json();
        setMsg({ type: 'error', text: error.message || 'Failed to submit return request' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Error: ' + err.message });
    } finally {
      setSubmittingReturn(false);
    }
  };

  const handleDownloadInvoice = async (order) => {
    try {
      const response = await fetch(`http://localhost:8080/api/invoices/${order.courierId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Invoice not found' }));
        setMsg({ type: 'error', text: errorData.message || 'Invoice not found. Please try again.' });
        return;
      }

      const data = await response.json();
      if (data && data.invoiceNumber) {
        generateInvoicePDF(order, data);
        setMsg({ type: 'success', text: `Invoice ${data.invoiceNumber} downloaded!` });
        setTimeout(() => setMsg(null), 3000);
      } else {
        setMsg({ type: 'error', text: 'Invalid invoice data received' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to download invoice: ' + err.message });
    }
  };

  const filtered = orders.filter(o => {
    const matchFilter = filter === 'ALL' ? true : o.status === filter;
    const matchSearch = search.trim() === '' ? true : (
      o.trackingId?.toLowerCase().includes(search.toLowerCase()) ||
      o.receiverName?.toLowerCase().includes(search.toLowerCase()) ||
      o.destination?.toLowerCase().includes(search.toLowerCase())
    );
    return matchFilter && matchSearch;
  });

  // C15. Booking Acceptance & Cancellation Handlers
  const handleOpenCancellationDialog = (order) => {
    // Calculate cancellation fee (this is a simple version - server calculates exact fee)
    let fee = 0;
    if (order.status === 'SEARCHING_FOR_AGENT') {
      fee = 0; // No fee while searching
    } else if (order.status === 'AGENT_ASSIGNED') {
      if (order.agentStartedTravelAt === null) {
        fee = 0; // Agent accepted but hasn't started travel
      } else if (order.agentReachedPickupAt === null) {
        fee = 30; // Agent travelling
      } else {
        fee = 40; // Agent at pickup
      }
    }
    
    setCancellationFee(fee);
    setCancellationModal(order);
  };

  const handleConfirmCancellation = async (reason) => {
    if (!cancellationModal) return;

    setCancellationLoading(true);
    try {
      const response = await bookingAcceptanceAPI.cancelBooking(
        cancellationModal.trackingId, 
        reason || 'Customer requested cancellation'
      );

      if (response.data.success) {
        setMsg({ 
          type: 'success', 
          text: `Booking cancelled. Refund amount: ₹${response.data.refund_amount?.toFixed(2) || 0}` 
        });
        setCancellationModal(null);
        setCancellationFee(0);
        
        // Reload orders
        setTimeout(() => {
          setReloadTrigger(prev => prev + 1);
        }, 1000);
      } else {
        setMsg({ type: 'error', text: response.data.error || 'Failed to cancel booking' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to cancel booking' });
    } finally {
      setCancellationLoading(false);
    }
  };

  const handleRetryBooking = (order) => {
    // Create new booking by navigating to book page with expired order info
    // This will trigger a new booking flow
    window.location.href = '/book?retry=' + order.trackingId;
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--navy)', marginBottom: '0.35rem' }}>
              My Orders & Shipments
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Track and manage all your parcel bookings in one unified interface.
            </p>
          </div>

          <Link to="/book" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '12px', fontWeight: '700' }}>
            + Book New Courier
          </Link>
        </div>

        {/* SEARCH & FILTER CONTROLS */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          
          {/* Status Filter Pills */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {FILTERS.map(f => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  style={{
                    padding: '0.55rem 1.15rem',
                    borderRadius: '24px',
                    border: 'none',
                    background: active ? 'var(--navy)' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#64748B',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#FFFFFF', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)', width: '100%', maxWidth: '300px' }}>
            <Search size={16} style={{ color: '#94A3B8', marginRight: '0.5rem' }} />
            <input
              placeholder="Search by ID or recipient..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ border: 'none', outline: 'none', fontSize: '0.875rem', width: '100%', color: 'var(--navy)' }}
            />
          </div>
        </div>

        {/* ORDERS LIST */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 0' }}>
            <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-subtle)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <Inbox size={32} />
            </div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>No Shipments Found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              {search || filter !== 'ALL' ? 'No orders match your filter criteria.' : 'You haven’t booked any courier packages yet.'}
            </p>
            <Link to="/book" className="btn btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              Book Courier Now
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {[...filtered].reverse().map(o => (
              <div
                key={o.courierId}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  padding: '1.5rem 1.75rem',
                  border: '1px solid #E2E8F0',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                {/* Left block: Tracking & Route */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'var(--primary-subtle)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Package size={24} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: '800', fontSize: '1rem', color: 'var(--navy)' }}>
                        {o.trackingId}
                      </span>
                      <button
                        onClick={() => handleCopy(o.trackingId)}
                        title="Copy Tracking ID"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', alignItems: 'center', padding: '2px' }}
                      >
                        {copiedId === o.trackingId ? <Check size={14} style={{ color: '#16A34A' }} /> : <Copy size={14} />}
                      </button>
                    </div>

                    <div style={{ fontSize: '0.925rem', fontWeight: '600', color: 'var(--navy)', marginTop: '2px' }}>
                      To: {o.receiverName}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#64748B', marginTop: '3px' }}>
                      <MapPin size={13} /> {o.destination}
                    </div>

                    <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '4px' }}>
                      Booked: {formatDate(o.createdAt)}
                    </div>
                  </div>
                </div>

                {/* Right block: Spec + Fare + Status + Action */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--navy)' }}>
                      ₹{(o.price - (o.discountAmount || 0)).toFixed(2)}
                    </div>
                    <div style={{ fontSize: '0.775rem', color: '#64748B' }}>
                      {o.weight} kg • {o.parcelType}
                    </div>
                  </div>

                  <StatusBadge status={o.status} />

                  {/* C15. Booking Status Notification */}
                  {(o.status === 'SEARCHING_FOR_AGENT' || o.status === 'AGENT_ASSIGNED' || o.status === 'REQUEST_EXPIRED') && (
                    <BookingStatusNotification 
                      status={o.status} 
                      booking={o}
                      onRetryClick={() => handleRetryBooking(o)}
                    />
                  )}

                  {/* C15. Countdown Timer for SEARCHING_FOR_AGENT */}
                  {o.status === 'SEARCHING_FOR_AGENT' && (
                    <BookingCountdown 
                      acceptanceDeadline={o.acceptanceDeadline} 
                      status={o.status}
                      onExpired={() => setReloadTrigger(prev => prev + 1)}
                    />
                  )}

                  {o.status === 'DELIVERED' && (
                    <>
                      {submittedRatings[o.courierId] ? (
                        <button
                          onClick={() => setRatingModal({ ...o, viewOnly: true, existingRating: submittedRatings[o.courierId] })}
                          style={{
                            padding: '0.55rem 1rem',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#DCFCE7',
                            color: '#166534',
                            fontWeight: '700',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            transition: 'all 0.2s'
                          }}
                          onMouseOver={(e) => e.target.style.background = '#BBFAE0'}
                          onMouseOut={(e) => e.target.style.background = '#DCFCE7'}
                        >
                          <Star size={14} style={{ fill: '#F59E0B' }} /> View Rating
                        </button>
                      ) : (
                        <button
                          onClick={() => setRatingModal(o)}
                          style={{
                            padding: '0.55rem 1rem',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#FFF1E7',
                            color: '#F97316',
                            fontWeight: '700',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            transition: 'all 0.2s'
                          }}
                          onMouseOver={(e) => e.target.style.background = '#FED7AA'}
                          onMouseOut={(e) => e.target.style.background = '#FFF1E7'}
                        >
                          <Star size={14} /> Rate
                        </button>
                      )}

                      <button
                        onClick={() => handleDownloadInvoice(o)}
                        style={{
                          padding: '0.55rem 1rem',
                          borderRadius: '8px',
                          border: 'none',
                          background: '#E0E7FF',
                          color: '#3730A3',
                          fontWeight: '700',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => e.target.style.background = '#C7D2FE'}
                        onMouseOut={(e) => e.target.style.background = '#E0E7FF'}
                      >
                        <Download size={14} /> Invoice PDF
                      </button>

                      <button
                        onClick={() => setReturnModal(o)}
                        style={{
                          padding: '0.55rem 1rem',
                          borderRadius: '8px',
                          border: 'none',
                          background: '#FEE2E2',
                          color: '#B91C1C',
                          fontWeight: '700',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => e.target.style.background = '#FECACA'}
                        onMouseOut={(e) => e.target.style.background = '#FEE2E2'}
                      >
                        <RotateCcw size={14} /> Return
                      </button>
                    </>
                  )}

                  {/* Show Invoice PDF button for all statuses */}
                  {(['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.status)) && (
                    <button
                      onClick={() => handleDownloadInvoice(o)}
                      style={{
                        padding: '0.55rem 1rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#E0E7FF',
                        color: '#3730A3',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.target.style.background = '#C7D2FE'}
                      onMouseOut={(e) => e.target.style.background = '#E0E7FF'}
                    >
                      <Download size={14} /> Invoice PDF
                    </button>
                  )}

                  {/* C15. Cancel Button for Active Bookings */}
                  {(o.status === 'SEARCHING_FOR_AGENT' || o.status === 'AGENT_ASSIGNED') && (
                    <button
                      onClick={() => handleOpenCancellationDialog(o)}
                      style={{
                        padding: '0.55rem 1rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#FEE2E2',
                        color: '#B91C1C',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.target.style.background = '#FECACA'}
                      onMouseOut={(e) => e.target.style.background = '#FEE2E2'}
                    >
                      <XCircle size={14} /> Cancel
                    </button>
                  )}

                  <Link
                    to={`/track?id=${o.trackingId}`}
                    className="btn btn-secondary btn-sm"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      padding: '0.55rem 1rem'
                    }}
                  >
                    Track Live <Navigation size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* RATING MODAL */}
        {ratingModal && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem'
          }}>
            <div style={{
              background: '#FFFFFF',
              borderRadius: '20px',
              padding: '2rem',
              maxWidth: '450px',
              width: '100%',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              position: 'relative'
            }}>
              {ratingModal?.viewOnly ? (
                // VIEW RATING MODE
                <>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#14243B', marginBottom: '1rem', textAlign: 'center' }}>
                    ⭐ Your Rating
                  </h2>

                  <p style={{ color: '#64748B', fontSize: '0.9rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                    Tracking: <strong>{ratingModal.trackingId}</strong>
                  </p>

                  {/* Display Stars */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={32}
                        style={{
                          color: star <= ratingModal.existingRating.agentRating ? '#F59E0B' : '#E5E7EB',
                          fill: star <= ratingModal.existingRating.agentRating ? '#F59E0B' : 'transparent'
                        }}
                      />
                    ))}
                  </div>

                  {/* Display Review */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{
                      padding: '1rem',
                      background: '#F8FAFC',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      color: '#64748B',
                      fontSize: '0.9rem',
                      minHeight: '60px',
                      display: 'flex',
                      alignItems: 'center',
                      fontStyle: 'italic'
                    }}>
                      "{ratingModal.existingRating.review || 'No additional feedback provided'}"
                    </div>
                  </div>

                  {/* Display Date */}
                  <div style={{ marginBottom: '1.5rem', textAlign: 'center', color: '#94A3B8', fontSize: '0.85rem' }}>
                    Submitted: {new Date(ratingModal.existingRating.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>

                  {/* Close Button */}
                  <button
                    onClick={() => {
                      setRatingModal(null);
                      setRating(0);
                      setReview('');
                    }}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '10px',
                      border: 'none',
                      background: '#14243B',
                      color: '#FFFFFF',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Close
                  </button>
                </>
              ) : (
                // SUBMIT RATING MODE
                <>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#14243B', marginBottom: '1rem', textAlign: 'center' }}>
                    ⭐ Rate Your Delivery
                  </h2>

                  <p style={{ color: '#64748B', fontSize: '0.9rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                    Tracking: <strong>{ratingModal.trackingId}</strong>
                  </p>

                  {/* Star Rating */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '50%',
                          border: 'none',
                          background: star <= rating ? '#F97316' : '#F1F5F9',
                          color: star <= rating ? '#FFFFFF' : '#94A3B8',
                          fontSize: '1.5rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        ★
                      </button>
                    ))}
                  </div>

                  {/* Review Text */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      color: '#14243B',
                      marginBottom: '0.5rem'
                    }}>
                      Share Your Feedback (Optional)
                    </label>
                    <textarea
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                      placeholder="Tell us about your delivery experience..."
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        fontSize: '0.85rem',
                        color: '#14243B',
                        fontFamily: 'inherit',
                        minHeight: '80px',
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  {/* Buttons */}
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={() => {
                        setRatingModal(null);
                        setRating(0);
                        setReview('');
                      }}
                      disabled={submitting}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        background: '#FFFFFF',
                        color: '#14243B',
                        fontWeight: '700',
                        cursor: 'pointer',
                        opacity: submitting ? 0.5 : 1
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitRating}
                      disabled={submitting || rating === 0}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: 'none',
                        background: rating === 0 ? '#CBD5E1' : '#F97316',
                        color: '#FFFFFF',
                        fontWeight: '700',
                        cursor: rating === 0 ? 'not-allowed' : 'pointer',
                        opacity: submitting || rating === 0 ? 0.6 : 1
                      }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Rating'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* RETURN MODAL */}
        {returnModal && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem'
          }}>
            <div style={{
              background: '#FFFFFF',
              borderRadius: '20px',
              padding: '2rem',
              maxWidth: '500px',
              width: '100%',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#14243B', marginBottom: '0.5rem' }}>
                ↩️ Request Return
              </h2>
              <p style={{ color: '#64748B', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Tracking: <strong>{returnModal.trackingId}</strong>
              </p>

              {msg && (
                <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', background: msg.type === 'success' ? '#DCFCE7' : '#FEE2E2', border: `1px solid ${msg.type === 'success' ? '#86EFAC' : '#FCA5A5'}`, color: msg.type === 'success' ? '#166534' : '#B91C1C', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  {msg.text}
                </div>
              )}

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#14243B', marginBottom: '0.5rem' }}>
                  Return Reason *
                </label>
                <select value={returnReason} onChange={(e) => setReturnReason(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '0.85rem', color: '#14243B' }}>
                  <option value="">Select reason...</option>
                  <option value="Damaged">Damaged Parcel</option>
                  <option value="Wrong Item">Wrong Item Received</option>
                  <option value="Not Required">Not Required Anymore</option>
                  <option value="Quality Issue">Quality Issue</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#14243B', marginBottom: '0.5rem' }}>
                  Additional Notes
                </label>
                <textarea value={returnNotes} onChange={(e) => setReturnNotes(e.target.value)} placeholder="Describe the issue..." style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '0.85rem', color: '#14243B', minHeight: '70px', resize: 'vertical', fontFamily: 'inherit' }} />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#14243B', marginBottom: '0.5rem' }}>
                  Pickup Address *
                </label>
                <textarea value={returnPickupAddr} onChange={(e) => setReturnPickupAddr(e.target.value)} placeholder="Where should we pick up the return?" style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '0.85rem', color: '#14243B', minHeight: '60px', resize: 'vertical', fontFamily: 'inherit' }} />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => setReturnModal(null)} disabled={submittingReturn} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#14243B', fontWeight: '700', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button onClick={handleRequestReturn} disabled={submittingReturn || !returnReason || !returnPickupAddr} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: 'none', background: '#B91C1C', color: '#FFFFFF', fontWeight: '700', cursor: 'pointer', opacity: submittingReturn ? 0.6 : 1 }}>
                  {submittingReturn ? 'Submitting...' : 'Submit Return Request'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* C15. CANCELLATION DIALOG */}
        <CancellationDialog
          isOpen={!!cancellationModal}
          onClose={() => setCancellationModal(null)}
          onConfirm={handleConfirmCancellation}
          booking={cancellationModal}
          cancellationFee={cancellationFee}
          refundAmount={(cancellationModal?.price || 0) - cancellationFee}
          loading={cancellationLoading}
        />

      </div>
    </DashboardLayout>
  );
}
