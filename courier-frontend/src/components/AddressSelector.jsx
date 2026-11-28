import React, { useState } from 'react';

export default function AddressSelector({ addresses, onSelect, type }) {
  const [showDropdown, setShowDropdown] = useState(false);

  if (!addresses || addresses.length === 0) {
    return null;
  }

  return (
    <div className="address-selector">
      <button
        type="button"
        className="btn-select-address"
        onClick={() => setShowDropdown(!showDropdown)}
        title={`Select from saved ${type} addresses`}
      >
        📋 Saved
      </button>

      {showDropdown && (
        <div className="address-dropdown">
          <div className="dropdown-header">
            <h4>Select Address</h4>
            <button
              type="button"
              className="btn-close"
              onClick={() => setShowDropdown(false)}
            >
              ✕
            </button>
          </div>

          <div className="address-list">
            {addresses.map((address, idx) => (
              <div
                key={idx}
                className="address-item"
                onClick={() => {
                  onSelect(address);
                  setShowDropdown(false);
                }}
              >
                <div className="address-label">
                  {address.isDefault && <span className="default-badge">DEFAULT</span>}
                  <strong>{address.label}</strong>
                </div>

                <div className="address-details">
                  <p className="recipient">{address.recipientName}</p>
                  <p className="phone">{address.recipientPhone}</p>
                  <p className="street">{address.address}</p>
                  <p className="location">
                    {address.city}, {address.state} {address.pincode}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
