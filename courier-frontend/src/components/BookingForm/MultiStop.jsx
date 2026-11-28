import React, { useState } from 'react';

export default function MultiStop({
  isMultiStop,
  deliveryStops,
  onAdd,
  onRemove,
  onChange,
}) {
  const [stopForm, setStopForm] = useState({
    recipientName: '',
    recipientPhone: '',
    address: '',
    city: '',
  });

  const handleAddStop = () => {
    if (stopForm.recipientName && stopForm.recipientPhone && stopForm.address) {
      onAdd({
        ...stopForm,
        sequenceNumber: deliveryStops.length + 1,
      });
      setStopForm({ recipientName: '', recipientPhone: '', address: '', city: '' });
    } else {
      alert('Please fill all required fields');
    }
  };

  const handleMultiStopToggle = (e) => {
    onChange('isMultiStop', e.target.checked);
  };

  return (
    <div className="form-section multi-stop-section">
      <h2>🚚 Multi-Stop Delivery (Optional)</h2>

      <div className="form-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={isMultiStop}
            onChange={handleMultiStopToggle}
          />
          {' '}Multiple Delivery Stops
        </label>
        <p className="hint">
          Deliver to multiple recipients in one booking. Perfect for bulk deliveries!
        </p>
      </div>

      {isMultiStop && (
        <div className="multi-stop-form">
          <div className="add-stop-form">
            <h4>Add Delivery Stop</h4>

            <div className="form-row">
              <div className="form-group">
                <label>Recipient Name *</label>
                <input
                  type="text"
                  value={stopForm.recipientName}
                  onChange={(e) => setStopForm({ ...stopForm, recipientName: e.target.value })}
                  placeholder="Name"
                />
              </div>

              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  value={stopForm.recipientPhone}
                  onChange={(e) => setStopForm({ ...stopForm, recipientPhone: e.target.value })}
                  placeholder="10-digit number"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  value={stopForm.address}
                  onChange={(e) => setStopForm({ ...stopForm, address: e.target.value })}
                  placeholder="Delivery address"
                />
              </div>

              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  value={stopForm.city}
                  onChange={(e) => setStopForm({ ...stopForm, city: e.target.value })}
                  placeholder="City name"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddStop}
              className="btn-add-stop"
            >
              + Add Stop
            </button>
          </div>

          {deliveryStops.length > 0 && (
            <div className="stops-list">
              <h4>Delivery Sequence</h4>
              <div className="stops-sequence">
                {deliveryStops.map((stop, index) => (
                  <div key={index} className="stop-card">
                    <div className="stop-sequence-number">{index + 1}</div>

                    <div className="stop-details">
                      <h5>{stop.recipientName}</h5>
                      <p className="phone">📞 {stop.recipientPhone}</p>
                      <p className="address">📍 {stop.address}</p>
                      {stop.city && <p className="city">🏙️ {stop.city}</p>}
                    </div>

                    <div className="stop-actions">
                      {index > 0 && (
                        <button
                          type="button"
                          className="btn-move-up"
                          onClick={() => {
                            const newStops = [...deliveryStops];
                            [newStops[index], newStops[index - 1]] = 
                            [newStops[index - 1], newStops[index]];
                            onChange('deliveryStops', newStops);
                          }}
                          title="Move up"
                        >
                          ⬆️
                        </button>
                      )}

                      {index < deliveryStops.length - 1 && (
                        <button
                          type="button"
                          className="btn-move-down"
                          onClick={() => {
                            const newStops = [...deliveryStops];
                            [newStops[index], newStops[index + 1]] = 
                            [newStops[index + 1], newStops[index]];
                            onChange('deliveryStops', newStops);
                          }}
                          title="Move down"
                        >
                          ⬇️
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn-remove"
                        onClick={() => onRemove(index)}
                        title="Remove stop"
                      >
                        ❌
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="stops-info">
                <strong>✓ Total Stops: {deliveryStops.length}</strong>
                <p>Delivery agent will visit each stop in the sequence shown above.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
