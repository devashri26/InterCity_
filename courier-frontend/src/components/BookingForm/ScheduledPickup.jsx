import React from 'react';

export default function ScheduledPickup({
  isScheduled,
  scheduledPickupAt,
  onChange,
  priceDiscount,
  basePrice,
}) {
  const handleScheduleToggle = (e) => {
    onChange('isScheduled', e.target.checked);
  };

  const handleDateTimeChange = (e) => {
    onChange('scheduledPickupAt', e.target.value);
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setHours(now.getHours() + 24);
    return now.toISOString().slice(0, 16);
  };

  const getHoursUntilPickup = () => {
    if (!scheduledPickupAt) return 0;
    const pickupTime = new Date(scheduledPickupAt);
    const now = new Date();
    return Math.floor((pickupTime - now) / (1000 * 60 * 60));
  };

  const discountAmount = basePrice ? Math.round((basePrice * priceDiscount) / 100 * 100) / 100 : 0;

  return (
    <div className="form-section scheduled-pickup-section">
      <h2>📅 Pickup Scheduling (Optional)</h2>

      <div className="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={isScheduled}
            onChange={handleScheduleToggle}
          />
          {' '}Schedule Pickup for Later
        </label>
        <p className="hint">
          🎉 Schedule pickup 24+ hours in advance and get <strong>{priceDiscount}% OFF</strong>
          {discountAmount > 0 && <span style={{ color: '#16A34A', fontWeight: '700' }}> (Save ₹{discountAmount.toFixed(2)})</span>}
        </p>
      </div>

      {isScheduled && (
        <div className="scheduled-pickup-form">
          <div className="form-group">
            <label htmlFor="scheduledPickup">Select Date & Time *</label>
            <input
              type="datetime-local"
              id="scheduledPickup"
              value={scheduledPickupAt || ''}
              onChange={handleDateTimeChange}
              min={getMinDateTime()}
              required={isScheduled}
              className="datetime-input"
            />
            <p className="hint">Must be at least 24 hours from now</p>
          </div>

          {scheduledPickupAt && (
            <div className="pickup-info">
              <div className="info-row">
                <span className="label">Scheduled Pickup Time:</span>
                <span className="value">
                  {new Date(scheduledPickupAt).toLocaleString()}
                </span>
              </div>
              <div className="info-row">
                <span className="label">Hours from now:</span>
                <span className={`value ${getHoursUntilPickup() >= 24 ? 'valid' : 'invalid'}`}>
                  {getHoursUntilPickup()} hours
                </span>
              </div>
              {getHoursUntilPickup() >= 24 && (
                <div className="discount-badge">
                  ✓ {priceDiscount}% Discount Applied! (Save ₹{discountAmount.toFixed(2)})
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
