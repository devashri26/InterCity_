import React, { useState } from 'react';

export default function VolumetricWeight({
  length,
  width,
  height,
  weight,
  onChange,
  volumetricWeight,
  chargeableWeight,
}) {
  const [showDimensions, setShowDimensions] = useState(false);

  return (
    <div className="volumetric-weight-section">
      <div className="toggle-header" onClick={() => setShowDimensions(!showDimensions)}>
        <h3>📏 Dimensions (Optional) - For Accurate Pricing</h3>
        <span className="toggle-icon">{showDimensions ? '▼' : '▶'}</span>
      </div>

      {showDimensions && (
        <div className="dimensions-form">
          <p className="hint">
            Enter parcel dimensions to calculate volumetric weight. We charge based on the
            greater of actual weight or volumetric weight.
          </p>

          <div className="dimension-inputs">
            <div className="form-group">
              <label>Length (cm)</label>
              <input
                type="number"
                name="length"
                value={length || ''}
                onChange={onChange}
                min="0"
                step="1"
                placeholder="30"
              />
            </div>

            <div className="form-group">
              <label>Width (cm)</label>
              <input
                type="number"
                name="width"
                value={width || ''}
                onChange={onChange}
                min="0"
                step="1"
                placeholder="20"
              />
            </div>

            <div className="form-group">
              <label>Height (cm)</label>
              <input
                type="number"
                name="height"
                value={height || ''}
                onChange={onChange}
                min="0"
                step="1"
                placeholder="10"
              />
            </div>
          </div>

          {volumetricWeight && (
            <div className="weight-calculation">
              <div className="calculation-box">
                <p className="formula">Formula: (Length × Width × Height) ÷ 5000</p>
                <p className="formula-example">
                  ({length} × {width} × {height}) ÷ 5000 = <strong>{volumetricWeight.toFixed(2)} kg</strong>
                </p>
              </div>

              <div className="weight-comparison">
                <div className="weight-item actual">
                  <span className="label">Actual Weight:</span>
                  <span className="value">{weight} kg</span>
                </div>

                <div className="weight-item volumetric">
                  <span className="label">Volumetric Weight:</span>
                  <span className="value">{volumetricWeight.toFixed(2)} kg</span>
                </div>

                <div className="weight-item chargeable">
                  <span className="label">📌 Chargeable Weight (Max):</span>
                  <span className="value highlight">
                    {chargeableWeight.toFixed(2)} kg
                  </span>
                </div>
              </div>

              {chargeableWeight > weight && (
                <div className="info-message">
                  <strong>ℹ️ Note:</strong> Parcel is large, so volumetric weight ({volumetricWeight.toFixed(2)} kg)
                  is used instead of actual weight. This ensures fair pricing for bulky items.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
