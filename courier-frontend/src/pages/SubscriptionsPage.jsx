import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/features.css';

export default function SubscriptionsPage() {
  const [plans, setPlans] = useState([]);
  const [userSubscription, setUserSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
    fetchUserSubscription();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await axios.get(
        'http://localhost:8080/api/subscriptions/plans'
      );
      setPlans(response.data);
    } catch (error) {
      console.error('Error fetching plans:', error);
    }
  };

  const fetchUserSubscription = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:8080/api/subscriptions/my-subscription',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUserSubscription(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      setLoading(false);
    }
  };

  const handleSubscribe = async (planId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:8080/api/subscriptions/subscribe/${planId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Subscription successful!');
      fetchUserSubscription();
    } catch (error) {
      console.error('Error subscribing:', error);
      alert('Error subscribing to plan');
    }
  };

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel your subscription?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.post(
          'http://localhost:8080/api/subscriptions/cancel',
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Subscription cancelled');
        fetchUserSubscription();
      } catch (error) {
        console.error('Error cancelling:', error);
      }
    }
  };

  return (
    <div className="subscriptions-container">
      <h1>📊 Subscription Plans</h1>

      {/* Current Subscription */}
      {userSubscription && (
        <div className="current-subscription">
          <h2>Your Current Subscription</h2>
          <div className="subscription-card current">
            <h3>{userSubscription.plan.planName}</h3>
            <p className="price">₹{userSubscription.plan.monthlyPrice}/month</p>
            <div className="subscription-info">
              <p><strong>Free Deliveries:</strong> {userSubscription.plan.freeDeliveries}/month</p>
              <p><strong>Used:</strong> {userSubscription.deliveriesUsed}/{userSubscription.plan.freeDeliveries}</p>
              <p><strong>Discount:</strong> {userSubscription.plan.discountPercentage}% on extra deliveries</p>
            </div>
            <button className="btn-cancel" onClick={handleCancel}>
              Cancel Subscription
            </button>
          </div>
        </div>
      )}

      {/* Available Plans */}
      <div className="available-plans">
        <h2>Available Plans</h2>
        <div className="plans-grid">
          {plans.map(plan => (
            <div key={plan.planId} className="plan-card">
              <h3>{plan.planName}</h3>
              <p className="price">₹{plan.monthlyPrice}<span>/month</span></p>
              <p className="description">{plan.description}</p>

              <div className="plan-features">
                <div className="feature">
                  <strong>{plan.freeDeliveries}</strong>
                  <span>Free Deliveries</span>
                </div>
                <div className="feature">
                  <strong>{plan.discountPercentage}%</strong>
                  <span>Discount on Extra</span>
                </div>
              </div>

              <button
                className="btn-subscribe"
                onClick={() => handleSubscribe(plan.planId)}
                disabled={userSubscription?.plan.planId === plan.planId}
              >
                {userSubscription?.plan.planId === plan.planId ? 'Current Plan' : 'Subscribe Now'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Benefits */}
      <div className="benefits-section">
        <h2>Why Subscribe?</h2>
        <div className="benefits-list">
          <div className="benefit-item">
            <span className="icon">💰</span>
            <span>Save up to 30% on every delivery</span>
          </div>
          <div className="benefit-item">
            <span className="icon">📦</span>
            <span>Get free deliveries each month</span>
          </div>
          <div className="benefit-item">
            <span className="icon">⚡</span>
            <span>Priority pickup & delivery</span>
          </div>
          <div className="benefit-item">
            <span className="icon">🎯</span>
            <span>Exclusive member benefits</span>
          </div>
        </div>
      </div>
    </div>
  );
}
