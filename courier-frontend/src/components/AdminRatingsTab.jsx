import { Star, Eye, Trash2 } from 'lucide-react';

export function AdminRatingsTab({ ratings, loading }) {
  if (loading) {
    return <div className="spinner" style={{ margin: '4rem auto' }} />;
  }

  if (ratings.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', background: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0' }}>
        <Star size={40} style={{ color: '#94A3B8', margin: '0 auto 1rem' }} />
        <p style={{ color: '#64748B', fontSize: '0.95rem' }}>No customer ratings yet</p>
      </div>
    );
  }

  const avgRating = ratings.length > 0 
    ? (ratings.reduce((sum, r) => sum + (r.agentRating || 0), 0) / ratings.length).toFixed(1)
    : 0;

  const ratingCounts = {
    5: ratings.filter(r => (r.agentRating || 0) === 5).length,
    4: ratings.filter(r => (r.agentRating || 0) === 4).length,
    3: ratings.filter(r => (r.agentRating || 0) === 3).length,
    2: ratings.filter(r => (r.agentRating || 0) === 2).length,
    1: ratings.filter(r => (r.agentRating || 0) === 1).length,
  };

  return (
    <div>
      {/* Rating Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Average Rating */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '1.5rem', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '0.5rem' }}>Average Rating</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--navy)' }}>
              {avgRating}
            </div>
            <div>
              <div style={{ display: 'flex', gap: '2px', marginBottom: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map(i => (
                  <Star 
                    key={i} 
                    size={16} 
                    fill={i <= avgRating ? '#F97316' : '#E2E8F0'} 
                    style={{ color: i <= avgRating ? '#F97316' : '#E2E8F0' }}
                  />
                ))}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                {ratings.length} ratings
              </div>
            </div>
          </div>
        </div>

        {/* Total Ratings */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '1.5rem', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '0.5rem' }}>Total Reviews</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary)' }}>
            {ratings.length}
          </div>
        </div>

        {/* 5-Star Count */}
        <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '1.5rem', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '0.5rem' }}>⭐⭐⭐⭐⭐ Excellent</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#16A34A' }}>
            {ratingCounts[5]}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.5rem' }}>
            {ratings.length > 0 ? Math.round((ratingCounts[5] / ratings.length) * 100) : 0}%
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>
          Rating Distribution
        </h3>
        {[5, 4, 3, 2, 1].map((star) => {
          const count = ratingCounts[star];
          const pct = ratings.length > 0 ? Math.round((count / ratings.length) * 100) : 0;
          return (
            <div key={star} style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {[...Array(star)].map((_, i) => (
                    <Star key={i} size={14} fill="#F97316" style={{ color: '#F97316' }} />
                  ))}
                  {[...Array(5 - star)].map((_, i) => (
                    <Star key={i} size={14} style={{ color: '#E2E8F0' }} />
                  ))}
                </div>
                <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: '600' }}>
                  {count} reviews ({pct}%)
                </span>
              </div>
              <div style={{ height: 8, background: '#F1F5F9', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ 
                  height: '100%', 
                  width: `${pct}%`, 
                  background: '#F97316', 
                  borderRadius: 4,
                  transition: 'width 0.5s ease'
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Ratings List */}
      <div style={{ background: '#FFFFFF', borderRadius: '18px', padding: '1.75rem', border: '1px solid #E2E8F0' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--navy)', marginBottom: '1.5rem' }}>
          Recent Customer Ratings
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textAlign: 'left', textTransform: 'uppercase' }}>Customer</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textAlign: 'left', textTransform: 'uppercase' }}>Agent</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textAlign: 'left', textTransform: 'uppercase' }}>Tracking ID</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textAlign: 'left', textTransform: 'uppercase' }}>Rating</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textAlign: 'left', textTransform: 'uppercase' }}>Review</th>
                <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textAlign: 'left', textTransform: 'uppercase' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {[...ratings].reverse().slice(0, 20).map((rating, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '0.9rem 1rem', fontWeight: '600', color: 'var(--navy)' }}>
                    {rating.customerName || 'Customer'}
                  </td>
                  <td style={{ padding: '0.9rem 1rem', fontWeight: '600', color: '#64748B' }}>
                    {rating.agentName || 'Agent'}
                  </td>
                  <td style={{ padding: '0.9rem 1rem', fontFamily: 'monospace', fontWeight: '700', color: 'var(--primary)', fontSize: '0.85rem' }}>
                    {rating.trackingId || '—'}
                  </td>
                  <td style={{ padding: '0.9rem 1rem' }}>
                    <div style={{ display: 'flex', gap: '2px' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          size={14} 
                          fill={i < (rating.agentRating || 0) ? '#F97316' : '#E2E8F0'}
                          style={{ color: i < (rating.agentRating || 0) ? '#F97316' : '#E2E8F0' }}
                        />
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '0.9rem 1rem', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#64748B', fontSize: '0.85rem' }}>
                    {rating.review || '—'}
                  </td>
                  <td style={{ padding: '0.9rem 1rem', fontSize: '0.8rem', color: '#94A3B8' }}>
                    {rating.createdAt ? new Date(rating.createdAt).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
