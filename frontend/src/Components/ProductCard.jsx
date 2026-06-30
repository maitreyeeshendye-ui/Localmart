import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  if (!product) return null;

  const daysLeft = product.expiryDate
    ? Math.ceil((new Date(product.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  let expiryColor = '#10b981';
  let expiryBg = '#ecfdf5';
  if (daysLeft !== null && daysLeft <= 7) { expiryColor = '#f59e0b'; expiryBg = '#fffbeb'; }
  if (daysLeft !== null && daysLeft <= 2) { expiryColor = '#ef4444'; expiryBg = '#fef2f2'; }

  return (
    <div style={{
      border: '1px solid #f1f5f9',
      borderRadius: '24px',
      overflow: 'hidden',
      backgroundColor: 'white',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0,0,0,0.1)'; }}
    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.05)'; }}
    >
      <div style={{ position: 'relative', overflow: 'hidden', paddingTop: '70%' }}>
        <img
          src={product.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'}
          alt={product.name}
          style={{
            position: 'absolute', top: 0, left: 0,
            width: '100%', height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s'
          }}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'; }}
        />
        <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px' }}>
          <span style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(4px)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: '800', color: '#1e293b' }}>
            {product.category}
          </span>
        </div>
        {daysLeft !== null && (
          <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
            <span style={{ background: expiryBg, color: expiryColor, padding: '4px 8px', borderRadius: '8px', fontSize: '0.65rem', fontWeight: '800' }}>
              {daysLeft <= 0 ? '⚠️ Expired' : `${daysLeft}d left`}
            </span>
          </div>
        )}
      </div>

      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.5rem', lineHeight: '1.4' }}>{product.name}</h3>

        {product.expiryDate && (
          <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
            📅 Expires: {product.expiryDate}
          </p>
        )}

        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
          <span style={{ fontSize: '1.25rem', fontWeight: '900', color: '#10b981' }}>₹{product.price}</span>
          <Link to={`/product/${product.id}`} className="btn-primary" style={{
            padding: '0.5rem 1.2rem',
            borderRadius: '12px',
            textDecoration: 'none',
            fontSize: '0.85rem',
            fontWeight: '800',
            width: 'auto'
          }}>
            View →
          </Link>
        </div>
      </div>
    </div>
  );
}
