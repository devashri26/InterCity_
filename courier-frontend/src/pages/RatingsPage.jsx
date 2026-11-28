import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/features.css';

export default function RatingsPage() {
  const [myRatings, setMyRatings] = useState([]);
  const [deliveredParcels, setDeliveredParcels] = useState([]);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState({
    courierId: null,
    agentRating: 5,
    deliveryRating: 5,
    review: '',
  });

  useEffect(() => {
    fetchRatings();
    fetchDeliveredParcels();
  }, []);

  const fetchRatings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:8080/api/ratings/my-ratings',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMyRatings(response.data);
    } catch (error) {
      console.error('Error fetching ratings:', error);
    }
  };

  const fetchDeliveredParcels = async () => {
    try {
      const token = localStorage.getItem('token');
      // Assuming there's an endpoint to get delivered parcels
      const response = await axios.get(
        'http://localhost:8080/api/couriers/delivered',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDeliveredParcels(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching parcels:', error);
      setLoading(false);
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:8080/api/ratings/submit',
        rating,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Rating submitted successfully!');
      fetchRatings();
      setSelectedParcel(null);
      setRating({ courierId: null, agentRating: 5, deliveryRating: 5, review: '' });
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Error submitting rating');
    }
  };

  const StarRating = ({ value, onChange, label }) => {
    return (
      <div className="star-rating-group">
        <label>{label}</label>
        <div className="star-rating">
          {[1, 2, 3, 4, 5].map(star => (
            <span
              key={star}
              className={`star ${star <= value ? 'filled' : ''}`}
              onClick={() => onChange(star)}
              style={{ cursor: 'pointer', fontSize: '24px', marginRight: '5px' }}
            >
              ⭐
            </span>
          ))}
        </div>
        <span className="rating-value">{value}/5</span>
      </div>
    );
  };

  return (
    <div className="ratings-container">
      <h1>⭐ Ratings & Reviews</h1>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {/* Submit New Rating */}
          {!selectedParcel && (
            <div className="rating-section">
              <h2>Rate a Delivery</h2>
              {deliveredParcels.length === 0 ? (
                <p>No delivered parcels to rate.</p>
              ) : (
                <div className="parcel-list">
                  {deliveredParcels.map(parcel => (
                    <div key={parcel.courierId} className="parcel-item">
                      <div className="parcel-info">
                        <p><strong>Tracking:</strong> {parcel.trackingId}</p>
                        <p><strong>To:</strong> {parcel.destination}</p>
                        <p><strong>Agent:</strong> {parcel.agentName || 'Unknown'}</p>
                      </div>
                      <button
                        className="btn-rate"
                        onClick={() => {
                          setSelectedParcel(parcel);
                          setRating({ courierId: parcel.courierId, agentRating: 5, deliveryRating: 5, review: '' });
                        }}
                      >
                        Rate Now
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Rating Form */}
          {selectedParcel && (
            <div className="rating-form-section">
              <div className="parcel-header">
                <h3>Rate Your Delivery - {selectedParcel.trackingId}</h3>
                <button className="btn-close" onClick={() => setSelectedParcel(null)}>✕</button>
              </div>

              <form onSubmit={handleSubmitRating}>
                <StarRating
                  value={rating.agentRating}
                  onChange={(value) => setRating({ ...rating, agentRating: value })}
                  label="Delivery Agent Rating"
                />

                <StarRating
                  value={rating.deliveryRating}
                  onChange={(value) => setRating({ ...rating, deliveryRating: value })}
                  label="Delivery Experience Rating"
                />

                <div className="form-group">
                  <label>Your Review (Optional)</label>
                  <textarea
                    value={rating.review}
                    onChange={(e) => setRating({ ...rating, review: e.target.value })}
                    placeholder="Share your feedback..."
                    rows="4"
                  />
                </div>

                <button type="submit" className="btn-submit">
                  Submit Rating
                </button>
              </form>
            </div>
          )}

          {/* My Ratings */}
          <div className="rating-section">
            <h2>My Ratings ({myRatings.length})</h2>
            {myRatings.length === 0 ? (
              <p>You haven't submitted any ratings yet.</p>
            ) : (
              <div className="ratings-list">
                {myRatings.map(r => (
                  <div key={r.ratingId} className="rating-item">
                    <div className="rating-stars">
                      <span className="stars">{'⭐'.repeat(r.agentRating)}</span>
                    </div>
                    <div className="rating-content">
                      <p><strong>{r.agentName}</strong> - {r.trackingId}</p>
                      <p>{r.review}</p>
                      <span className="rating-date">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
