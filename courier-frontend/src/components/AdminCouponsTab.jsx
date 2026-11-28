import { useState } from 'react';
import { Plus, Trash2, Edit3 } from 'lucide-react';

export function AdminCouponsTab({ coupons, loading, onCreateCoupon }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    couponCode: '',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    maxUsage: 100,
    expiryDate: '',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreateCoupon(formData);
      setFormData({
        couponCode: '',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        maxUsage: 100,
        expiryDate: '',
        description: ''
      });
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="spinner" style={{ margin: '4rem auto' }} />;
  }

  const activeCoupons = coupons.filter(c => !c.expiryDate || new Date(c.expiryDate) > new Date());
  const expiredCoupons = coupons.filter(c => c.expiryDate && new Date(c.expiryDate) <= new Date());

  return (
    <div>
      {/* Header with Create Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--navy)', margin: 0 }}>
            Manage Promo Codes
          </h2>
          <p style={{ color: '#64748B', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Create and monitor coupon campaigns for customer acquisition and engagement
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '12px', fontWeight: '700' }}
        >
          <Plus size={18} /> New Coupon
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '2px solid #F97316', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>
            Create New Promo Code
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            {/* Coupon Code */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>
                Coupon Code *
              </label>
              <input
                type="text"
                value={formData.couponCode}
                onChange={(e) => setFormData({ ...formData, couponCode: e.target.value.toUpperCase() })}
                placeholder="e.g., WELCOME10"
                className="form-control"
                required
                disabled={submitting}
              />
            </div>

            {/* Discount Type */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>
                Discount Type
              </label>
              <select
                value={formData.discountType}
                onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                className="form-control"
                disabled={submitting}
              >
                <option value="PERCENTAGE">Percentage Off (%)</option>
                <option value="FLAT">Flat Amount (₹)</option>
              </select>
            </div>

            {/* Discount Value */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>
                Discount Value {formData.discountType === 'PERCENTAGE' ? '(%)' : '(₹)'} *
              </label>
              <input
                type="number"
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: parseFloat(e.target.value) })}
                className="form-control"
                min="0"
                required
                disabled={submitting}
              />
            </div>

            {/* Max Usage */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>
                Max Times It Can Be Used
              </label>
              <input
                type="number"
                value={formData.maxUsage}
                onChange={(e) => setFormData({ ...formData, maxUsage: parseInt(e.target.value) })}
                className="form-control"
                min="1"
                disabled={submitting}
              />
            </div>

            {/* Expiry Date */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>
                Expiry Date
              </label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="form-control"
                min={new Date().toISOString().split('T')[0]}
                disabled={submitting}
              />
            </div>

            {/* Description */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '0.5rem' }}>
                Description/Terms
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="e.g., Valid for new customers only..."
                className="form-control"
                style={{ minHeight: '80px', resize: 'vertical' }}
                disabled={submitting}
              />
            </div>

            {/* Buttons */}
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.75rem' }}>
              <button
                type="submit"
                disabled={submitting || !formData.couponCode}
                className="btn btn-primary"
                style={{ flex: 1, padding: '0.85rem', borderRadius: '10px', fontWeight: '700' }}
              >
                {submitting ? 'Creating...' : '+ Create Coupon'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={submitting}
                className="btn btn-secondary"
                style={{ flex: 1, padding: '0.85rem', borderRadius: '10px', fontWeight: '700' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '1.4rem', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '500', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Total Coupons</div>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--navy)' }}>{coupons.length}</div>
        </div>
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '1.4rem', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '500', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Active</div>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#16A34A' }}>{activeCoupons.length}</div>
        </div>
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '1.4rem', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '500', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Expired</div>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#DC2626' }}>{expiredCoupons.length}</div>
        </div>
      </div>

      {/* Active Coupons */}
      <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>
          Active Coupons
        </h3>
        {activeCoupons.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#94A3B8' }}>
            No active coupons. Create one to get started!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {activeCoupons.map((coupon, idx) => (
              <div key={idx} style={{ background: '#F8FAFC', borderRadius: '14px', padding: '1.25rem', border: '2px solid #DCFCE7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--primary)' }}>
                      {coupon.couponCode}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '0.25rem' }}>
                      {coupon.discountType === 'PERCENTAGE' 
                        ? `${coupon.discountValue}% off` 
                        : `₹${coupon.discountValue} off`}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.7rem', background: '#DCFCE7', color: '#166534', padding: '4px 10px', borderRadius: '20px', fontWeight: '700' }}>
                    Active
                  </span>
                </div>

                <div style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '0.75rem' }}>
                  <div>📊 Usage: {coupon.usageCount || 0} / {coupon.maxUsage}</div>
                  {coupon.expiryDate && (
                    <div>📅 Expires: {new Date(coupon.expiryDate).toLocaleDateString()}</div>
                  )}
                </div>

                {coupon.description && (
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8', fontStyle: 'italic' }}>
                    "{coupon.description}"
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button 
                    onClick={() => {
                      // Edit button - populate form with coupon data
                      setFormData({
                        couponCode: coupon.couponCode,
                        discountType: coupon.discountType,
                        discountValue: coupon.discountValue,
                        maxUsage: coupon.maxUsage,
                        expiryDate: coupon.expiryDate ? coupon.expiryDate.split('T')[0] : '',
                        description: coupon.description
                      });
                      setShowForm(true);
                    }}
                    style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: 'none', background: '#E0F2FE', color: '#0284C7', fontWeight: '600', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <Edit3 size={12} style={{ marginRight: '0.25rem', display: 'inline' }} /> Edit
                  </button>
                  <button 
                    onClick={async () => {
                      if (window.confirm(`Delete coupon ${coupon.couponCode}?`)) {
                        try {
                          await fetch(`http://localhost:8080/api/coupons/${coupon.couponId}`, {
                            method: 'DELETE',
                            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                          });
                          // Reload coupons
                          onCreateCoupon(null);
                        } catch (e) {
                          console.error('Delete failed:', e);
                        }
                      }
                    }}
                    style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: 'none', background: '#FEE2E2', color: '#DC2626', fontWeight: '600', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <Trash2 size={12} style={{ marginRight: '0.25rem', display: 'inline' }} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expired Coupons */}
      {expiredCoupons.length > 0 && (
        <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>
            Expired Coupons ({expiredCoupons.length})
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {expiredCoupons.map((coupon, idx) => (
              <div key={idx} style={{ background: '#F8FAFC', borderRadius: '14px', padding: '1.25rem', border: '2px solid #FEE2E2', opacity: 0.6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#94A3B8' }}>
                      {coupon.couponCode}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '0.25rem' }}>
                      {coupon.discountType === 'PERCENTAGE' 
                        ? `${coupon.discountValue}% off` 
                        : `₹${coupon.discountValue} off`}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.7rem', background: '#FEE2E2', color: '#DC2626', padding: '4px 10px', borderRadius: '20px', fontWeight: '700' }}>
                    Expired
                  </span>
                </div>

                <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginBottom: '1rem' }}>
                  <div>📊 Final Usage: {coupon.usageCount || 0}</div>
                  <div>📅 Expired: {new Date(coupon.expiryDate).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
