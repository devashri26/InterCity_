import React from 'react';

export default function InsuranceSection({
  hasInsurance,
  declaredValue,
  onChange,
}) {
  const insuranceCharge = declaredValue ? (declaredValue * 0.005).toFixed(2) : 0;

  return (
    <div className="form-section insurance-section">
      <h2>🛡️ Parcel Insurance (Optional)</h2>

      <div className="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={hasInsurance}
            onChange={(e) => onChange('hasInsurance', e.target.checked)}
          />
          {' '}Add Insurance Protection
        </label>
        <p className="hint">Protect your parcel against loss or damage</p>
      </div>

      {hasInsurance && (
        <div className="insurance-form">
          <div className="form-group">
            <label>Declared Parcel Value (₹) *</label>
            <input
              type="number"
              value={declaredValue || ''}
              onChange={(e) => onChange('declaredValue', parseFloat(e.target.value) || 0)}
              min="0"
              step="100"
              placeholder="Enter value of items"
              required={hasInsurance}
              className="value-input"
            />
            <p className="hint">Enter the total value of items in the parcel</p>
          </div>

          {declaredValue > 0 && (
            <div className="insurance-breakdown">
              <div className="breakdown-item">
                <span className="label">Declared Value:</span>
                <span className="value">₹{declaredValue.toFixed(2)}</span>
              </div>

              <div className="breakdown-item">
                <span className="label">Insurance Rate:</span>
                <span className="value">0.5% of value</span>
              </div>

              <div className="breakdown-item insurance-charge">
                <span className="label">Insurance Charge:</span>
                <span className="value">₹{insuranceCharge}</span>
              </div>

              <div className="coverage-info">
                <h4>📋 Coverage Includes:</h4>
                <ul>
                  <li>✓ Loss during transit</li>
                  <li>✓ Damage coverage</li>
                  <li>✓ Theft protection</li>
                  <li>✓ Full declared value coverage</li>
                </ul>
              </div>

              <div className="terms">
                <p>
                  <strong>Terms:</strong> Insurance claim must be filed within 24 hours of delivery. 
                  Original proof of value required.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
