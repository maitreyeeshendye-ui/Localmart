import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { shopAPI } from '../services/api';
import { MapPin, Star, PackageSearch, ArrowLeft } from 'lucide-react';
import ProductCard from '../components/ProductCard';

export default function ShopDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      shopAPI.getById(id),
      shopAPI.getProducts(id)
    ])
      .then(([shopRes, prodRes]) => {
        setShop(shopRes.data);
        setProducts(prodRes.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Shop not found or failed to load products');
        setLoading(false);
      });
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
      <div className="spinner"></div>
      <p style={{ fontWeight: '700', color: '#64748b' }}>Opening shop doors...</p>
    </div>
  );

  if (error) return (
    <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>
      <span style={{ fontSize: '4rem' }}>🏪</span>
      <h2 style={{ marginTop: '1rem' }}>{error}</h2>
      <button className="btn-primary" onClick={() => navigate('/discover')} style={{ marginTop: '1.5rem', width: 'auto', padding: '0.7rem 2rem' }}>
        ← Back to Discovery
      </button>
    </div>
  );

  if (!shop) return null;

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: 'calc(100vh - 64px)' }}>
      {/* Shop Header Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #a0d1f2 0%, #6ba8d4 100%)', 
        padding: '3rem 1rem', 
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative elements */}
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }}></div>
        <div style={{ position: 'absolute', bottom: '-80px', left: '-20px', width: '250px', height: '250px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}></div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <button 
            onClick={() => navigate(-1)} 
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: 'none', 
              color: 'white', 
              padding: '0.5rem 1rem', 
              borderRadius: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              cursor: 'pointer',
              marginBottom: '2rem',
              fontWeight: '700',
              backdropFilter: 'blur(10px)'
            }}
          >
            <ArrowLeft size={18} /> Back
          </button>

          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <div style={{ 
              width: '120px', height: '120px', 
              background: 'white', 
              borderRadius: '24px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: '3.5rem',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
            }}>
              🏪
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: '900', margin: 0 }}>{shop.name}</h1>
                {shop.verified && <span style={{ background: '#34d399', color: 'white', padding: '4px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '800' }}>✓ VERIFIED SHOP</span>}
              </div>
              <p style={{ fontSize: '1.1rem', opacity: 0.9, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={20} /> {shop.address || 'Location provided on order'}
              </p>
              <div style={{ display: 'flex', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '800' }}>
                  <Star fill="white" size={18} /> {shop.rating?.toFixed(1) || 'N/A'} Shop Rating
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', opacity: 0.9 }}>
                   by {shop.ownerName}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container" style={{ padding: '3rem 1rem' }}>
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
             <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1e293b' }}>Shop Inventory</h2>
             <p style={{ color: '#64748b' }}>Browse through {products.length} products available at this location</p>
          </div>
        </div>

        {products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem', background: 'white', borderRadius: '32px', border: '1px solid #f1f5f9' }}>
            <PackageSearch size={64} style={{ color: '#94a3b8', marginBottom: '1.5rem' }} />
            <h3 style={{ fontWeight: '800', color: '#1e293b' }}>No products found in this shop</h3>
            <p style={{ color: '#64748b' }}>Check back later or browse other nearby shops.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
            {products.map(p => (
              <ShopProductCard key={p.id} product={p} shopId={shop.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ShopProductCard({ product, shopId }) {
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
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}
    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-6px)'}
    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
    >
      <div style={{ position: 'relative', overflow: 'hidden', paddingTop: '75%' }}>
        <img
          src={product.imageUrl}
          alt={product.name}
          style={{
            position: 'absolute', top: 0, left: 0,
            width: '100%', height: '100%',
            objectFit: 'cover'
          }}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'; }}
        />
        {daysLeft !== null && (
          <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
            <span style={{ background: expiryBg, color: expiryColor, padding: '4px 8px', borderRadius: '8px', fontSize: '0.65rem', fontWeight: '800' }}>
              {daysLeft <= 0 ? '⚠️ Expired' : `${daysLeft}d left`}
            </span>
          </div>
        )}
      </div>

      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.2rem' }}>{product.name}</h3>
        <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '1rem' }}>📅 Expires: {product.expiryDate}</p>

        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '1.25rem', fontWeight: '900', color: '#10b981' }}>₹{product.price}</span>
          <Link 
            to={`/product/${product.id}?shopId=${shopId}`} 
            className="btn-primary" 
            style={{
                width: 'auto',
                padding: '0.5rem 1.2rem',
                borderRadius: '12px',
                textDecoration: 'none',
                fontSize: '0.85rem',
                fontWeight: '800'
            }}
          >
            View →
          </Link>
        </div>
      </div>
    </div>
  );
}
