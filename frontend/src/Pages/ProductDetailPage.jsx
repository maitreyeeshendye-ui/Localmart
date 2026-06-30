import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { productService, cartService, getCurrentUserId } from '../services/api';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [shops, setShops] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  const [shopSearch, setShopSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Check if a shopId was passed in the URL (e.g., from ShopDetailPage)
  const queryParams = new URLSearchParams(location.search);
  const preSelectedShopId = queryParams.get('shopId');

  useEffect(() => {
    Promise.all([
      productService.getById(id),
      productService.getShopsForProduct(id)
    ])
      .then(([prodRes, shopsRes]) => {
        const fetchedProduct = prodRes.data;
        const fetchedShops = shopsRes.data || [];
        
        setProduct(fetchedProduct);
        setShops(fetchedShops);
        
        // If a shopId was pre-selected, find and set it immediately
        if (preSelectedShopId) {
          const shop = fetchedShops.find(s => s.id === preSelectedShopId);
          if (shop) {
            setSelectedShop(shop);
          }
        }
        
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Product not found');
        setLoading(false);
      });
  }, [id, preSelectedShopId]);

  const filteredShops = shops.filter(s =>
    s.name.toLowerCase().includes(shopSearch.toLowerCase()) ||
    (s.ownerName && s.ownerName.toLowerCase().includes(shopSearch.toLowerCase()))
  );

  const handleAddToCart = async () => {
    const userId = getCurrentUserId();
    if (!userId) {
      navigate('/login');
      return;
    }
    if (!selectedShop) {
      alert('Please select a shop first!');
      return;
    }
    setAdding(true);
    try {
      await cartService.add(userId, {
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        shopId: selectedShop.id,
        shopName: selectedShop.name,
        quantity: 1,
      });
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 2000);
    } catch (err) {
      console.error('Add to cart failed', err);
      alert('Failed to add to cart. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
      <div className="spinner"></div>
      <p style={{ fontWeight: '700', color: '#64748b' }}>Loading product details...</p>
    </div>
  );

  if (error) return (
    <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>
      <span style={{ fontSize: '4rem' }}>😕</span>
      <h2 style={{ marginTop: '1rem' }}>{error}</h2>
      <button className="btn-primary" onClick={() => navigate('/products')} style={{ marginTop: '1.5rem', width: 'auto', padding: '0.7rem 2rem' }}>
        ← Back to Products
      </button>
    </div>
  );

  if (!product) return null;

  const daysLeft = product.expiryDate ? Math.ceil((new Date(product.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
  let expiryColor = '#10b981', expiryBg = '#ecfdf5', expiryLabel = '✅ Fresh';
  if (daysLeft !== null && daysLeft <= 7) { expiryColor = '#f59e0b'; expiryBg = '#fffbeb'; expiryLabel = '⏰ Expiring soon'; }
  if (daysLeft !== null && daysLeft <= 2) { expiryColor = '#ef4444'; expiryBg = '#fef2f2'; expiryLabel = '⚠️ Urgent'; }
  if (daysLeft !== null && daysLeft <= 0) { expiryLabel = '❌ Expired'; }

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: 'calc(100vh - 64px)', padding: '2rem 1rem' }}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <button onClick={() => navigate(-1)} style={{ color: '#7bb3d4', marginBottom: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', fontWeight: '700' }}>
          ← Back
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', background: 'white', borderRadius: '32px', padding: '2.5rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' }}>
          
          {/* Product Image */}
          <div style={{ borderRadius: '24px', overflow: 'hidden', position: 'relative' }}>
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: '24px' }}
              onError={e => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600'; }}
            />
            <div style={{ position: 'absolute', top: '16px', left: '16px' }}>
              <span style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)', padding: '6px 14px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: '800', color: '#1e293b' }}>
                {product.category}
              </span>
            </div>
          </div>

          {/* Product Info */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: '900', color: '#1e293b', marginBottom: '1rem', lineHeight: '1.3' }}>{product.name}</h1>

            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#10b981', marginBottom: '1.5rem' }}>
              ₹{product.price}
            </div>

            {/* Expiry Info */}
            {product.expiryDate && (
              <div style={{ background: expiryBg, color: expiryColor, padding: '1rem 1.25rem', borderRadius: '16px', marginBottom: '1.5rem', border: `1px solid ${expiryColor}20` }}>
                <div style={{ fontWeight: '800', fontSize: '0.95rem', marginBottom: '4px' }}>{expiryLabel}</div>
                <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                  Expiry Date: <strong>{product.expiryDate}</strong>
                  {daysLeft !== null && daysLeft > 0 && ` (${daysLeft} days remaining)`}
                </div>
              </div>
            )}

            {/* Shop Selection or Display */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '800', fontSize: '0.9rem', color: '#1e293b', marginBottom: '0.5rem' }}>
                🏪 {preSelectedShopId ? 'Selling Shop' : `Choose a shop to buy from (${shops.length} available)`}
              </label>
              
              {preSelectedShopId && selectedShop ? (
                /* Pre-selected shop from ShopDetailPage */
                <div style={{
                  padding: '1rem',
                  borderRadius: '16px',
                  background: '#f0f9ff',
                  border: '2px solid #3b82f6',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontWeight: '800', color: '#1e3a8a', fontSize: '1.1rem' }}>{selectedShop.name}</div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>by {selectedShop.ownerName}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                     <div style={{ color: '#f59e0b', fontWeight: '800' }}>⭐ {selectedShop.rating?.toFixed(1)}</div>
                     {selectedShop.verified && <div style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: '900' }}>VERIFIED</div>}
                  </div>
                </div>
              ) : (
                /* Standard shop selector */
                <div style={{ position: 'relative' }}>
                  <div
                    onClick={() => setShowDropdown(!showDropdown)}
                    style={{
                      padding: '0.8rem 1rem',
                      borderRadius: '14px',
                      border: selectedShop ? '2px solid #10b981' : '2px solid #e2e8f0',
                      backgroundColor: selectedShop ? '#f0fdf4' : '#f8fafc',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontWeight: '700', color: selectedShop ? '#166534' : '#94a3b8' }}>
                      {selectedShop ? `✅ ${selectedShop.name}` : 'Select a shop...'}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{showDropdown ? '▲' : '▼'}</span>
                  </div>

                  {showDropdown && (
                    <div style={{
                      position: 'absolute', top: '110%', left: 0, right: 0,
                      background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0',
                      boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                      zIndex: 50, maxHeight: '280px', overflow: 'hidden',
                      display: 'flex', flexDirection: 'column'
                    }}>
                      {/* Search inside dropdown */}
                      <div style={{ padding: '0.75rem', borderBottom: '1px solid #f1f5f9' }}>
                        <input
                          type="text"
                          placeholder="🔍 Search shops..."
                          value={shopSearch}
                          onChange={e => setShopSearch(e.target.value)}
                          style={{
                            width: '100%', padding: '0.6rem 0.8rem',
                            border: '1.5px solid #f1f5f9', borderRadius: '10px',
                            fontSize: '0.85rem', backgroundColor: '#f8fafc'
                          }}
                          onClick={e => e.stopPropagation()}
                        />
                      </div>
                      <div style={{ overflowY: 'auto', maxHeight: '200px' }}>
                        {filteredShops.length === 0 ? (
                          <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                            No shops found
                          </div>
                        ) : (
                          filteredShops.map(shop => (
                            <div
                              key={shop.id}
                              onClick={() => { setSelectedShop(shop); setShowDropdown(false); setShopSearch(''); }}
                              style={{
                                padding: '0.75rem 1rem',
                                cursor: 'pointer',
                                borderBottom: '1px solid #f8fafc',
                                transition: 'all 0.15s',
                                backgroundColor: selectedShop?.id === shop.id ? '#f0fdf4' : 'white',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                              }}
                              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f0f9ff'}
                              onMouseLeave={e => e.currentTarget.style.backgroundColor = selectedShop?.id === shop.id ? '#f0fdf4' : 'white'}
                            >
                              <div>
                                <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#1e293b' }}>{shop.name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>by {shop.ownerName}</div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {shop.verified && <span style={{ fontSize: '0.7rem', background: '#ecfdf5', color: '#059669', padding: '2px 8px', borderRadius: '6px', fontWeight: '700' }}>✓ Verified</span>}
                                <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: '700' }}>⭐ {shop.rating?.toFixed(1)}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Add to Cart */}
            <div style={{ marginTop: 'auto' }}>
              {addedSuccess ? (
                <div style={{
                  display: 'flex', gap: '1rem', alignItems: 'center'
                }}>
                  <div style={{
                    flex: 1, padding: '1rem', borderRadius: '16px',
                    background: '#ecfdf5', color: '#059669', fontWeight: '800',
                    textAlign: 'center', fontSize: '1rem'
                  }}>
                    ✅ Added to Cart!
                  </div>
                  <button onClick={() => navigate('/cart')} className="btn-primary" style={{ width: 'auto', padding: '1rem 1.5rem', borderRadius: '16px' }}>
                    View Cart →
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  className="btn-primary"
                  disabled={adding || !selectedShop}
                  style={{
                    padding: '1.1rem', borderRadius: '16px',
                    fontSize: '1.1rem', fontWeight: '800',
                    opacity: (!selectedShop || adding) ? 0.5 : 1,
                  }}
                >
                  {adding ? '⏳ Adding...' : (selectedShop ? `🛒 Add to Cart from ${selectedShop.name}` : '🏪 Select a shop first')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
