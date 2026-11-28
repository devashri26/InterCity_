import React, { useState } from 'react';

export default function CouponCode({
  couponCode,
  couponDiscount,
  discountApplied,
  error,
  onApply,
  basePrice,
}) {
  const [inputCode, setInputCode] = useState(couponCode);

  const handleApply = () => {
    if (inputCode.trim()) {
      onApply(inputCode.trim());
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleApply();
    }
  };

  const finalPrice = basePrice - couponDiscount;
  const discountPercentage = basePrice > 0 ? ((couponDiscount / basePrice) * 100).toFixed(0) : 0;

  return (
    <div className="form-section coupon-section">
      <h2>🎟️ Promo Code (Optional)</h2>

      {!discountApplied ? (
        <div className="coupon-input-group">
          <div className="form-group">
            <label>Have a Coupon Code?</label>
            <div className="coupon-input-wrapper">
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                onKeyPress={handleKeyPress}
                placeholder="Enter coupon code (e.g., FIRST50)"
                className="coupon-input"
                disabled={discountApplied}
              />
              <button
                type="button"
                onClick={handleApply}
                className="btn-apply-coupon"
                disabled={discountApplied || !inputCode.trim()}
              >
                Apply
              </button>
            </div>
            <p className="hint">Popular codes: FIRST50, WELCOME20, SAVE100</p>
          </div>

          {error && (
            <div className="error-message">
              ❌ {error}
            </div>
          )}
        </div>
      ) : (
        <div className="coupon-applied-box">
          <div className="success-message">
            ✅ Coupon "{couponCode}" Applied Successfully!
          </div>

          <div className="discount-breakdown">
            <div className="breakdown-row">
              <span className="label">Original Price:</span>
              <span className="value">₹{basePrice.toFixed(2)}</span>
            </div>

            <div className="breakdown-row discount-row">
              <span className="label">Discount ({discountPercentage}%):</span>
              <span className="value discount">-₹{couponDiscount.toFixed(2)}</span>
            </div>

            <div className="breakdown-row final">
              <span className="label">Final Price:</span>
              <span className="value">₹{finalPrice.toFixed(2)}</span>
            </div>
          </div>

          <div className="savings-badge">
            💰 You Save ₹{couponDiscount.toFixed(2)}!
          </div>
        </div>
      )}

      <div className="coupon-benefits-info">
        <h4>💡 Available Coupon Benefits:</h4>
        <div className="benefits-grid">
          <div className="benefit-item">
            <span className="code">FIRST50</span>
            <span className="desc">50% off on first booking</span>
          </div>
          <div className="benefit-item">
            <span className="code">WELCOME20</span>
            <span className="desc">₹20 off on orders above ₹100</span>
          </div>
          <div className="benefit-item">
            <span className="code">SAVE100</span>
            <span className="desc">₹100 off on orders above ₹500</span>
          </div>
          <div className="benefit-item">
            <span className="code">REFER10</span>
            <span className="desc">₹10 bonus on referral</span>
          </div>
        </div>
      </div>
    </div>
  );
}
