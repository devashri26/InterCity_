import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/features.css';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    templateName: '',
    description: '',
    pickupAddress: '',
    pickupCity: '',
    pickupState: '',
    pickupPincode: '',
    recipientName: '',
    recipientPhone: '',
    deliveryAddress: '',
    deliveryCity: '',
    deliveryState: '',
    deliveryPincode: '',
    parcelType: 'documents',
    weight: 1,
    length: null,
    width: null,
    height: null,
    isFragile: false,
    requiresInsurance: false,
    deliveryPreferences: [],
  });

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:8080/api/templates/my-templates',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTemplates(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching templates:', error);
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
        await axios.put(
          `http://localhost:8080/api/templates/${editingId}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          'http://localhost:8080/api/templates/create',
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      fetchTemplates();
      resetForm();
      setShowForm(false);
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Error saving template');
    }
  };

  const handleEdit = (template) => {
    setFormData(template);
    setEditingId(template.templateId);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this template?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(
          `http://localhost:8080/api/templates/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        fetchTemplates();
      } catch (error) {
        console.error('Error deleting template:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      templateName: '',
      description: '',
      pickupAddress: '',
      pickupCity: '',
      pickupState: '',
      pickupPincode: '',
      recipientName: '',
      recipientPhone: '',
      deliveryAddress: '',
      deliveryCity: '',
      deliveryState: '',
      deliveryPincode: '',
      parcelType: 'documents',
      weight: 1,
      length: null,
      width: null,
      height: null,
      isFragile: false,
      requiresInsurance: false,
      deliveryPreferences: [],
    });
    setEditingId(null);
  };

  if (loading) {
    return <div className="loading">Loading templates...</div>;
  }

  return (
    <div className="templates-container">
      <h1>📋 Shipment Templates</h1>

      <button
        className="btn-add-new"
        onClick={() => {
          resetForm();
          setShowForm(!showForm);
        }}
      >
        {showForm ? 'Cancel' : '+ Create Template'}
      </button>

      {showForm && (
        <div className="template-form-section">
          <h2>{editingId ? 'Edit Template' : 'Create New Template'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Template Name *</label>
              <input
                type="text"
                name="templateName"
                value={formData.templateName}
                onChange={handleInputChange}
                placeholder="e.g., Office to Warehouse"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Notes about this shipment"
                rows="2"
              />
            </div>

            <h3>Pickup Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  name="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="pickupCity"
                  value={formData.pickupCity}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <h3>Delivery Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Recipient Name *</label>
                <input
                  type="text"
                  name="recipientName"
                  value={formData.recipientName}
                  onChange={handleInputChange}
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
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  name="deliveryAddress"
                  value={formData.deliveryAddress}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="deliveryCity"
                  value={formData.deliveryCity}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <h3>Parcel Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Type *</label>
                <select
                  name="parcelType"
                  value={formData.parcelType}
                  onChange={handleInputChange}
                >
                  <option value="documents">Documents</option>
                  <option value="electronics">Electronics</option>
                  <option value="clothing">Clothing</option>
                  <option value="books">Books</option>
                  <option value="food">Food</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  min="0.1"
                  step="0.1"
                />
              </div>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="isFragile"
                  checked={formData.isFragile}
                  onChange={handleInputChange}
                />
                {' '}Fragile Handling
              </label>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="requiresInsurance"
                  checked={formData.requiresInsurance}
                  onChange={handleInputChange}
                />
                {' '}Add Insurance
              </label>
            </div>

            <button type="submit" className="btn-submit">
              {editingId ? 'Update Template' : 'Create Template'}
            </button>
          </form>
        </div>
      )}

      {/* Templates List */}
      <div className="templates-list">
        {templates.length === 0 ? (
          <p className="no-data">No templates yet. Create one to save time on future bookings!</p>
        ) : (
          <div className="templates-grid">
            {templates.map(template => (
              <div key={template.templateId} className="template-card">
                <h3>{template.templateName}</h3>
                {template.description && <p className="description">{template.description}</p>}

                <div className="template-details">
                  <p><strong>From:</strong> {template.pickupAddress}</p>
                  <p><strong>To:</strong> {template.deliveryAddress}</p>
                  <p><strong>Type:</strong> {template.parcelType}</p>
                  <p><strong>Weight:</strong> {template.weight} kg</p>
                </div>

                <div className="template-actions">
                  <button className="btn-use" onClick={() => alert('Use in booking (feature)')}>
                    ⚡ Use Now
                  </button>
                  <button className="btn-edit" onClick={() => handleEdit(template)}>
                    ✏️ Edit
                  </button>
                  <button className="btn-delete" onClick={() => handleDelete(template.templateId)}>
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
