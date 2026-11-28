import React from 'react';

export default function PriceBreakdown({
  basePrice,
  volumetricWeight,
  chargeableWeight,
  scheduledDiscount,
  insuranceCharge,
  couponDiscount,
  deliveryPreferences,
  tax,
  finalPrice,
}) {
  // Calculate preference surcharges
  const getPreferenceSurcharge = () => {
    const charges = {
      'CALL_BEFORE': 10,
      'RING_TWICE': 5,
      'HAND_TO_PERSON': 15,
      'LEAVE_AT_DOOR': 0,
    };
    return deliveryPreferences.reduce((sum, pref) => sum + (charges[pref] || 0), 0);
  };

  const preferenceSurcharge = getPreferenceSurcharge();
  const scheduledDiscountAmount = (basePrice * scheduledDiscount) / 100;

  const subtotal = basePrice + preferenceSurcharge + insuranceCharge - scheduledDiscountAmount - couponDiscount;

  return (
    <div className="price-breakdown-section">
      <h2>💰 Price Breakdown</h2>

      <div className="breakdown-container">
        {/* Base Price Section */}
        <div className="breakdown-group base-price-group">
          <div className="group-title">Base Fare</div>

          <div className="breakdown-row">
            <span className="item-label">Base Price</span>
            <span className="item-value">₹{basePrice.toFixed(2)}</span>
          </div>

          {volumetricWeight && chargeableWeight && (
            <div className="weight-info">
              <p className="small">
                Volumetric Weight: {volumetricWeight.toFixed(2)} kg | 
                Chargeable: {chargeableWeight.toFixed(2)} kg
              </p>
            </div>
          )}
        </div>

        {/* Additional Charges */}
        {(preferenceSurcharge > 0 || insuranceCharge > 0 || scheduledDiscountAmount > 0) && (
          <div className="breakdown-group charges-group">
            <div className="group-title">Additional Charges</div>

            {preferenceSurcharge > 0 && (
              <div className="breakdown-row">
                <span className="item-label">Delivery Preferences</span>
                <span className="item-value">+₹{preferenceSurcharge.toFixed(2)}</span>
              </div>
            )}

            {insuranceCharge > 0 && (
              <div className="breakdown-row">
                <span className="item-label">Insurance (0.5%)</span>
                <span className="item-value">+₹{insuranceCharge.toFixed(2)}</span>
              </div>
            )}

            {scheduledDiscountAmount > 0 && (
              <div className="breakdown-row discount">
                <span className="item-label">Scheduled Pickup Discount</span>
                <span className="item-value">-₹{scheduledDiscountAmount.toFixed(2)}</span>
              </div>
            )}
          </div>
        )}

        {/* Discounts Section */}
        {(couponDiscount > 0) && (
          <div className="breakdown-group discounts-group">
            <div className="group-title">Discounts Applied</div>

            {couponDiscount > 0 && (
              <div className="breakdown-row discount">
                <span className="item-label">Coupon Discount</span>
                <span className="item-value">-₹{couponDiscount.toFixed(2)}</span>
              </div>
            )}
          </div>
        )}

        {/* Subtotal */}
        <div className="breakdown-row subtotal">
          <span className="item-label">Subtotal</span>
          <span className="item-value">₹{subtotal.toFixed(2)}</span>
        </div>

        {/* Tax */}
        <div className="breakdown-row tax">
          <span className="item-label">Tax (18% GST)</span>
          <span className="item-value">₹{tax.toFixed(2)}</span>
        </div>

        {/* Final Total */}
        <div className="breakdown-row final-total">
          <span className="item-label">Total Amount Due</span>
          <span className="item-value">₹{finalPrice.toFixed(2)}</span>
        </div>
      </div>

      {/* Price Summary Card */}
      <div className="price-summary-card">
        <div className="summary-item">
          <span className="summary-label">Total Payable:</span>
          <span className="summary-value">₹{finalPrice.toFixed(2)}</span>
        </div>

        {(couponDiscount > 0 || scheduledDiscountAmount > 0) && (
          <div className="summary-item savings">
            <span className="summary-label">💰 Total Savings:</span>
            <span className="summary-value">₹{(couponDiscount + scheduledDiscountAmount).toFixed(2)}</span>
          </div>
        )}

        {scheduledDiscountAmount > 0 && (
          <div className="summary-item savings-detail">
            <span className="summary-label">📅 Scheduled Pickup Discount:</span>
            <span className="summary-value savings-green">-₹{scheduledDiscountAmount.toFixed(2)}</span>
          </div>
        )}

        {couponDiscount > 0 && (
          <div className="summary-item savings-detail">
            <span className="summary-label">🎟️ Coupon Discount:</span>
            <span className="summary-value savings-green">-₹{couponDiscount.toFixed(2)}</span>
          </div>
        )}

        <div className="price-info">
          <p>✓ 100% Secure & Insured Transit</p>
          <p>✓ Real-time Tracking Available</p>
          <p>✓ Money-back Guarantee</p>
        </div>
      </div>
    </div>
  );
}
