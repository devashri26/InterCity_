import React from 'react';

const PREFERENCE_OPTIONS = [
  {
    id: 'CALL_BEFORE',
    label: 'Call Before Delivery',
    description: 'Delivery agent will call you before arrival',
    surcharge: 10,
    icon: '📞',
  },
  {
    id: 'RING_TWICE',
    label: 'Ring Twice',
    description: 'Ring doorbell twice to alert recipient',
    surcharge: 5,
    icon: '🔔',
  },
  {
    id: 'LEAVE_AT_DOOR',
    label: 'Leave at Door',
    description: 'Leave package at doorstep if no one is home',
    surcharge: 0,
    icon: '🚪',
  },
  {
    id: 'HAND_TO_PERSON',
    label: 'Hand to Person Only',
    description: 'Package must be delivered to recipient in person',
    surcharge: 15,
    icon: '🤝',
  },
];

export default function DeliveryPreferences({ preferences, onChange }) {
  const handleToggle = (preference) => {
    if (preferences.includes(preference)) {
      onChange(preferences.filter(p => p !== preference));
    } else {
      onChange([...preferences, preference]);
    }
  };

  const totalSurcharge = PREFERENCE_OPTIONS
    .filter(opt => preferences.includes(opt.id))
    .reduce((sum, opt) => sum + opt.surcharge, 0);

  return (
    <div className="form-section delivery-preferences-section">
      <h2>🎯 Delivery Preferences (Optional)</h2>
      <p className="section-description">
        Choose how you'd like your parcel to be delivered
      </p>

      <div className="preferences-grid">
        {PREFERENCE_OPTIONS.map(option => (
          <div
            key={option.id}
            className={`preference-card ${preferences.includes(option.id) ? 'selected' : ''}`}
            onClick={() => handleToggle(option.id)}
          >
            <div className="card-header">
              <input
                type="checkbox"
                checked={preferences.includes(option.id)}
                onChange={() => handleToggle(option.id)}
                className="preference-checkbox"
              />
              <span className="icon">{option.icon}</span>
            </div>

            <div className="card-content">
              <h4>{option.label}</h4>
              <p className="description">{option.description}</p>

              {option.surcharge > 0 ? (
                <span className="surcharge">+₹{option.surcharge}</span>
              ) : (
                <span className="surcharge free">FREE</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {preferences.length > 0 && (
        <div className="preferences-summary">
          <h4>📌 Selected Preferences:</h4>
          <div className="selected-list">
            {PREFERENCE_OPTIONS
              .filter(opt => preferences.includes(opt.id))
              .map(opt => (
                <div key={opt.id} className="selected-item">
                  <span className="label">{opt.label}</span>
                  <span className={`charge ${opt.surcharge === 0 ? 'free' : ''}`}>
                    {opt.surcharge === 0 ? 'FREE' : `+₹${opt.surcharge}`}
                  </span>
                </div>
              ))}
          </div>

          {totalSurcharge > 0 && (
            <div className="total-surcharge">
              <strong>Total Additional Charges: ₹{totalSurcharge}</strong>
            </div>
          )}
        </div>
      )}

      <div className="preferences-info">
        <p>
          <strong>💡 Tip:</strong> These preferences ensure your package is delivered exactly how 
          you want it. Delivery agent will follow your instructions.
        </p>
      </div>
    </div>
  );
}
