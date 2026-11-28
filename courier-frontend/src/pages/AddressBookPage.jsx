import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/features.css';

export default function AddressBookPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    label: '',
    recipientName: '',
    recipientPhone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'PICKUP',
    isDefault: false,
  });

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:8080/api/addresses/my-addresses',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAddresses(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching addresses:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');

      if (editingId) {
        // Update
        await axios.put(
          `http://localhost:8080/api/addresses/${editingId}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        // Create
        await axios.post(
          'http://localhost:8080/api/addresses/save',
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      fetchAddresses();
      resetForm();
      setShowAddForm(false);
    } catch (error) {
      console.error('Error saving address:', error);
      alert('Error saving address. Please try again.');
    }
  };

  const handleEdit = (address) => {
    setFormData(address);
    setEditingId(address.addressId);
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(
          `http://localhost:8080/api/addresses/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        fetchAddresses();
      } catch (error) {
        console.error('Error deleting address:', error);
        alert('Error deleting address. Please try again.');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      label: '',
      recipientName: '',
      recipientPhone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      addressType: 'PICKUP',
      isDefault: false,
    });
    setEditingId(null);
  };

  if (loading) {
    return <div className="loading">Loading addresses...</div>;
  }

  const pickupAddresses = addresses.filter(a => a.addressType === 'PICKUP');
  const deliveryAddresses = addresses.filter(a => a.addressType === 'DELIVERY');

  return (
    <div className="address-book-container">
      <h1>📋 My Address Book</h1>

      <button
        className="btn-add-new"
        onClick={() => {
          resetForm();
          setShowAddForm(!showAddForm);
        }}
      >
        {showAddForm ? 'Cancel' : '+ Add New Address'}
      </button>

      {showAddForm && (
        <div className="form-section">
          <h2>{editingId ? 'Edit Address' : 'Add New Address'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Label *</label>
                <input
                  type="text"
                  name="label"
                  value={formData.label}
                  onChange={handleInputChange}
                  placeholder="e.g., Home, Office, Warehouse"
                  required
                />
              </div>

              <div className="form-group">
                <label>Address Type *</label>
                <select
                  name="addressType"
                  value={formData.addressType}
                  onChange={handleInputChange}
                >
                  <option value="PICKUP">Pickup Address</option>
                  <option value="DELIVERY">Delivery Address</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Recipient Name *</label>
                <input
                  type="text"
                  name="recipientName"
                  value={formData.recipientName}
                  onChange={handleInputChange}
                  placeholder="Name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  name="recipientPhone"
                  value={formData.recipientPhone}
                  onChange={handleInputChange}
                  placeholder="10-digit number"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Address *</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Street address"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="City"
                  required
                />
              </div>

              <div className="form-group">
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  placeholder="State"
                  required
                />
              </div>

              <div className="form-group">
                <label>Pincode *</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  placeholder="6-digit pincode"
                  required
                />
              </div>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleInputChange}
                />
                {' '}Set as Default
              </label>
            </div>

            <button type="submit" className="btn-submit">
              {editingId ? 'Update Address' : 'Save Address'}
            </button>
          </form>
        </div>
      )}

      {/* Pickup Addresses */}
      <div className="address-section">
        <h2>🏠 Pickup Addresses ({pickupAddresses.length})</h2>
        {pickupAddresses.length === 0 ? (
          <p className="no-data">No pickup addresses saved. Add one to save time on future bookings!</p>
        ) : (
          <div className="address-grid">
            {pickupAddresses.map(address => (
              <AddressCard
                key={address.addressId}
                address={address}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Delivery Addresses */}
      <div className="address-section">
        <h2>📦 Delivery Addresses ({deliveryAddresses.length})</h2>
        {deliveryAddresses.length === 0 ? (
          <p className="no-data">No delivery addresses saved. Add one to save time on future bookings!</p>
        ) : (
          <div className="address-grid">
            {deliveryAddresses.map(address => (
              <AddressCard
                key={address.addressId}
                address={address}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AddressCard({ address, onEdit, onDelete }) {
  return (
    <div className="address-card">
      <div className="card-header">
        <h3>{address.label}</h3>
        {address.isDefault && <span className="default-badge">DEFAULT</span>}
      </div>

      <div className="card-body">
        <p className="recipient">{address.recipientName}</p>
        <p className="phone">📞 {address.recipientPhone}</p>
        <p className="street">{address.address}</p>
        <p className="city">{address.city}, {address.state} {address.pincode}</p>
      </div>

      <div className="card-actions">
        <button className="btn-edit" onClick={() => onEdit(address)}>
          ✏️ Edit
        </button>
        <button className="btn-delete" onClick={() => onDelete(address.addressId)}>
          🗑️ Delete
        </button>
      </div>
    </div>
  );
}
