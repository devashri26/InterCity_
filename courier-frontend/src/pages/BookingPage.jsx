import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ScheduledPickup from '../components/BookingForm/ScheduledPickup';
import InsuranceSection from '../components/BookingForm/InsuranceSection';
import VolumetricWeight from '../components/BookingForm/VolumetricWeight';
import MultiStop from '../components/BookingForm/MultiStop';
import DeliveryPreferences from '../components/BookingForm/DeliveryPreferences';
import CouponCode from '../components/BookingForm/CouponCode';
import PriceBreakdown from '../components/BookingForm/PriceBreakdown';
import AddressSelector from '../components/AddressSelector';
import '../styles/features.css';

export default function BookingPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [couponError, setCouponError] = useState('');

  const [formData, setFormData] = useState({
    // Pickup & Destination
    pickupAddress: '',
    destination: '',
    receiverName: '',
    receiverPhone: '',
    
    // Parcel Specifications
    parcelType: 'documents',
    weight: 1,
    distance: 10,
    
    // C8 - Volumetric Weight
    length: null,
    width: null,
    height: null,
    
    // C2 - Scheduled Pickup
    scheduledPickupAt: null,
    isScheduled: false,
    
    // C7 - Insurance
    hasInsurance: false,
    declaredValue: 0,
    
    // C14 - Delivery Preferences
    deliveryPreferences: [],
    
    // C9 - Multi-stop
    deliveryStops: [],
    isMultiStop: false,
    
    // C3 - Coupon
    couponCode: '',
    couponDiscount: 0,
    
    // Other
    isFragile: false,
    deliverySpeed: 'STANDARD',
  });

  // Load saved addresses on mount
  useEffect(() => {
    fetchSavedAddresses();
    fetchTemplates();
  }, []);

  const fetchSavedAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:8080/api/addresses/my-addresses',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSavedAddresses(response.data);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  const fetchTemplates = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:8080/api/templates/my-templates',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTemplates(response.data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleAddressSelect = (address) => {
    setFormData({
      ...formData,
      pickupAddress: address.address,
      receiverName: address.recipientName,
      receiverPhone: address.recipientPhone,
    });
  };

  const handleTemplateSelect = (template) => {
    setFormData({
      ...formData,
      pickupAddress: template.pickupAddress,
      destination: template.deliveryAddress,
      receiverName: template.recipientName,
      receiverPhone: template.recipientPhone,
      parcelType: template.parcelType,
      weight: template.weight,
      length: template.length,
      width: template.width,
      height: template.height,
      hasInsurance: template.requiresInsurance,
      deliveryPreferences: template.deliveryPreferences?.split(',') || [],
    });
  };

  const handleMultiStopAdd = (stop) => {
    setFormData({
      ...formData,
      deliveryStops: [...formData.deliveryStops, stop],
    });
  };

  const handleMultiStopRemove = (index) => {
    setFormData({
      ...formData,
      deliveryStops: formData.deliveryStops.filter((_, i) => i !== index),
    });
  };

  const handleDeliveryPreferencesChange = (preferences) => {
    setFormData({
      ...formData,
      deliveryPreferences: preferences,
    });
  };

  const handleCouponApply = async (couponCode) => {
    try {
      const response = await axios.post(
        'http://localhost:8080/api/coupons/validate',
        {
          couponCode,
          cartValue: calculateBasePrice(),
        }
      );

      if (response.data.isValid) {
        setFormData({
          ...formData,
          couponCode,
          couponDiscount: response.data.discountAmount,
        });
        setDiscountApplied(true);
        setCouponError('');
      } else {
        setCouponError(response.data.message);
      }
    } catch (error) {
      setCouponError('Error validating coupon. Please try again.');
    }
  };

  const calculateBasePrice = () => {
    const weight = formData.weight || 1;
    if (weight <= 1) return 50;
    if (weight <= 5) return 100;
    if (weight <= 10) return 200;
    return 200 + (weight - 10) * 20;
  };

  const calculateVolumetricWeight = () => {
    if (!formData.length || !formData.width || !formData.height) return null;
    return (formData.length * formData.width * formData.height) / 5000;
  };

  const getChargeableWeight = () => {
    const actual = formData.weight;
    const volumetric = calculateVolumetricWeight();
    if (!volumetric) return actual;
    return Math.max(actual, volumetric);
  };

  const calculateFinalPrice = () => {
    let price = calculateBasePrice();

    // Apply scheduled pickup discount
    if (formData.isScheduled && formData.scheduledPickupAt) {
      const pickupTime = new Date(formData.scheduledPickupAt);
      const now = new Date();
      const hoursUntilPickup = (pickupTime - now) / (1000 * 60 * 60);
      if (hoursUntilPickup >= 24) {
        price *= 0.95; // 5% discount
      }
    }

    // Add delivery preferences surcharge
    formData.deliveryPreferences.forEach(pref => {
      switch (pref) {
        case 'CALL_BEFORE':
          price += 10;
          break;
        case 'RING_TWICE':
          price += 5;
          break;
        case 'HAND_TO_PERSON':
          price += 15;
          break;
        default:
          break;
      }
    });

    // Add insurance
    if (formData.hasInsurance && formData.declaredValue) {
      price += formData.declaredValue * 0.005;
    }

    // Apply coupon discount
    price -= formData.couponDiscount;

    // Add tax (18% GST)
    const tax = price * 0.18;

    return { basePrice: calculateBasePrice(), finalPrice: price + tax, tax };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...formData,
        deliveryPreferences: formData.deliveryPreferences.join(','),
      };

      const response = await axios.post(
        'http://localhost:8080/api/couriers/create',
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Redirect to payment or success page
      navigate(`/order-summary/${response.data.courierId}`);
    } catch (error) {
      console.error('Booking error:', error);
      alert('Error creating booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const { finalPrice, tax } = calculateFinalPrice();

  return (
    <div className="booking-container">
      <div className="booking-form-wrapper">
        <h1>📦 Book Your Courier</h1>

        {/* Template Selector */}
        {templates.length > 0 && (
          <div className="template-selector">
            <h3>Use Recent Template</h3>
            <select onChange={(e) => handleTemplateSelect(templates[e.target.value])}>
              <option value="">Select a template...</option>
              {templates.map((t, idx) => (
                <option key={idx} value={idx}>
                  {t.templateName}
                </option>
              ))}
            </select>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* ===== SECTION 1: Pickup & Destination ===== */}
          <div className="form-section">
            <h2>📍 Pickup & Destination Route</h2>

            <div className="form-row">
              <div className="form-group">
                <label>Doorstep Pickup Address *</label>
                <div className="address-input-group">
                  <input
                    type="text"
                    name="pickupAddress"
                    value={formData.pickupAddress}
                    onChange={handleInputChange}
                    placeholder="Enter pickup address"
                    required
                  />
                  {savedAddresses.length > 0 && (
                    <AddressSelector
                      addresses={savedAddresses.filter(a => a.addressType === 'PICKUP')}
                      onSelect={handleAddressSelect}
                      type="PICKUP"
                    />
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>Delivery Destination Address *</label>
                <input
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleInputChange}
                  placeholder="Enter delivery address"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Receiver Name *</label>
                <input
                  type="text"
                  name="receiverName"
                  value={formData.receiverName}
                  onChange={handleInputChange}
                  placeholder="Receiver name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Receiver Phone *</label>
                <input
                  type="tel"
                  name="receiverPhone"
                  value={formData.receiverPhone}
                  onChange={handleInputChange}
                  placeholder="10-digit number"
                  required
                />
              </div>
            </div>
          </div>

          {/* ===== SECTION 2: Parcel Specifications + Volumetric ===== */}
          <div className="form-section">
            <h2>📦 Parcel Specifications</h2>

            <div className="form-row">
              <div className="form-group">
                <label>Category / Type *</label>
                <select name="parcelType" value={formData.parcelType} onChange={handleInputChange}>
                  <option value="documents">Documents</option>
                  <option value="electronics">Electronics</option>
                  <option value="clothing">Clothing</option>
                  <option value="books">Books</option>
                  <option value="food">Food Items</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Package Weight (kg) *</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  min="0.1"
                  step="0.1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Distance (km)</label>
                <input
                  type="number"
                  name="distance"
                  value={formData.distance}
                  onChange={handleInputChange}
                  min="0"
                  step="1"
                />
              </div>
            </div>

            {/* C8 - Volumetric Weight */}
            <VolumetricWeight
              length={formData.length}
              width={formData.width}
              height={formData.height}
              weight={formData.weight}
              onChange={handleInputChange}
              volumetricWeight={calculateVolumetricWeight()}
              chargeableWeight={getChargeableWeight()}
            />

            {/* Fragile Option */}
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="isFragile"
                  checked={formData.isFragile}
                  onChange={handleInputChange}
                />
                {' '}🔴 Fragile / Delicate Handling
              </label>
              <p className="hint">Applies public cushioning and high-priority transit care</p>
            </div>
          </div>

          {/* ===== SECTION 3: C2 - Scheduled Pickup ===== */}
          <ScheduledPickup
            isScheduled={formData.isScheduled}
            scheduledPickupAt={formData.scheduledPickupAt}
            onChange={(field, value) => setFormData({ ...formData, [field]: value })}
            priceDiscount={5}
          />

          {/* ===== SECTION 4: C7 - Insurance ===== */}
          <InsuranceSection
            hasInsurance={formData.hasInsurance}
            declaredValue={formData.declaredValue}
            onChange={(field, value) => setFormData({ ...formData, [field]: value })}
          />

          {/* ===== SECTION 5: C14 - Delivery Preferences ===== */}
          <DeliveryPreferences
            preferences={formData.deliveryPreferences}
            onChange={handleDeliveryPreferencesChange}
          />

          {/* ===== SECTION 6: C9 - Multi-stop Delivery ===== */}
          <MultiStop
            isMultiStop={formData.isMultiStop}
            deliveryStops={formData.deliveryStops}
            onAdd={handleMultiStopAdd}
            onRemove={handleMultiStopRemove}
            onChange={(field, value) => setFormData({ ...formData, [field]: value })}
          />

          {/* ===== SECTION 7: Delivery Speed ===== */}
          <div className="form-section">
            <h2>⚡ Delivery Speed</h2>
            <div className="speed-options">
              <label className="speed-option">
                <input
                  type="radio"
                  name="deliverySpeed"
                  value="STANDARD"
                  checked={formData.deliverySpeed === 'STANDARD'}
                  onChange={handleInputChange}
                />
                <span>Standard (3-5 days)</span>
                <span className="price-badge">Base Price</span>
              </label>
              <label className="speed-option">
                <input
                  type="radio"
                  name="deliverySpeed"
                  value="EXPRESS"
                  checked={formData.deliverySpeed === 'EXPRESS'}
                  onChange={handleInputChange}
                />
                <span>Express (1-2 days)</span>
                <span className="price-badge">+₹50</span>
              </label>
              <label className="speed-option">
                <input
                  type="radio"
                  name="deliverySpeed"
                  value="SAME_DAY"
                  checked={formData.deliverySpeed === 'SAME_DAY'}
                  onChange={handleInputChange}
                />
                <span>Same Day</span>
                <span className="price-badge">+₹100</span>
              </label>
            </div>
          </div>

          {/* ===== SECTION 8: C3 - Coupon Code ===== */}
          <CouponCode
            couponCode={formData.couponCode}
            couponDiscount={formData.couponDiscount}
            discountApplied={discountApplied}
            error={couponError}
            onApply={handleCouponApply}
            basePrice={calculateBasePrice()}
          />

          {/* ===== PRICE BREAKDOWN ===== */}
          <PriceBreakdown
            basePrice={calculateBasePrice()}
            volumetricWeight={calculateVolumetricWeight()}
            chargeableWeight={getChargeableWeight()}
            scheduledDiscount={formData.isScheduled ? 5 : 0}
            insuranceCharge={formData.hasInsurance ? formData.declaredValue * 0.005 : 0}
            couponDiscount={formData.couponDiscount}
            deliveryPreferences={formData.deliveryPreferences}
            tax={tax}
            finalPrice={finalPrice}
          />

          {/* Submit Button */}
          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading ? '⏳ Processing...' : '✓ Confirm & Book Dispatch'}
          </button>
        </form>
      </div>
    </div>
  );
}
