import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService, orderService, getCurrentUserId } from '../services/api';

export default function UserProfilePage() {
  const [activeTab, setActiveTab] = useState("orders");
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = getCurrentUserId();
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [userRes, ordersRes] = await Promise.all([
          userService.getProfile(userId),
          orderService.getByUser(userId)
        ]);
        if (userRes.data) {
          setUser(userRes.data);
          setOrders(ordersRes.data || []);
        } else {
          throw new Error("User not found");
        }
      } catch (err) {
        console.error("Profile fetch error", err);
        if (err.response?.status === 401 || err.response?.status === 404) {
          localStorage.removeItem('localmart_user');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('localmart_user');
    localStorage.removeItem('localmart_token');
    navigate('/login');
  };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: '1rem' }}>
      <div className="spinner"></div>
      <p style={{ fontWeight: '700', color: '#64748b' }}>Fetching your profile...</p>
    </div>
  );

  if (!user) return (
    <div style={{ textAlign: 'center', padding: '5rem' }}>
      <h2>Failed to load profile</h2>
      <button className="btn-primary" onClick={() => window.location.reload()} style={{ marginTop: '1rem' }}>Try Again</button>
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ backgroundColor: '#f8fafc', minHeight: '100vh', padding: '2rem 1rem' }}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* Profile Header */}
        <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', borderRadius: '32px', padding: '3rem', marginBottom: '2.5rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', color: 'white', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '2rem' }}>
            <div>
              <div style={{ width: '80px', height: '80px', background: 'rgba(255,255,255,0.1)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', marginBottom: '1.5rem', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>👤</div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '0.5rem' }}>{user.name}</h1>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', opacity: 0.8, fontSize: '1rem' }}>
                <span>📧 {user.email}</span>
                <span>📞 {user.phone || 'No phone added'}</span>
                <span>🏠 {user.address || 'No address added'}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn-primary" style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)', padding: '0.8rem 1.5rem', fontSize: '1rem' }}>Edit Details</button>
              <button onClick={handleLogout} style={{ background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', padding: '0.8rem 1.5rem', fontWeight: '800', cursor: 'pointer' }}>Logout</button>
            </div>
          </div>
          {/* Decorative circles */}
          <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }}></div>
        </div>

        {/* Dynamic Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          {[
            { id: 'orders', label: '📦 Order History', count: orders.length },
            { id: 'addresses', label: '📍 Saved Addresses' },
            { id: 'payments', label: '💳 Payment Methods' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '1rem 2rem', borderRadius: '16px', border: 'none', cursor: 'pointer',
                background: activeTab === tab.id ? '#a0d1f2' : 'white',
                color: activeTab === tab.id ? '#034e7a' : '#64748b',
                fontWeight: '800', fontSize: '0.95rem', transition: 'all 0.2s',
                boxShadow: activeTab === tab.id ? '0 10px 15px -3px rgba(160, 209, 242, 0.4)' : '0 1px 3px rgba(0,0,0,0.05)',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.label} {tab.count !== undefined && <span style={{ marginLeft: '8px', opacity: 0.6 }}>{tab.count}</span>}
            </button>
          ))}
        </div>

        {/* Content Section */}
        <div style={{ background: 'white', borderRadius: '32px', padding: '2.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
          {activeTab === 'orders' && (
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '2rem', color: '#1e293b' }}>Recent Orders</h2>
              {orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                  <span style={{ fontSize: '4rem' }}>🛒</span>
                  <h3 style={{ marginTop: '1.5rem', fontWeight: '800', color: '#1e293b' }}>No orders yet</h3>
                  <p style={{ color: '#64748b', marginBottom: '2rem' }}>Ready to support your local shops?</p>
                  <button className="btn-primary" onClick={() => navigate('/products')} style={{ padding: '0.8rem 2.5rem' }}>Start Shopping 🛍️</button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {orders.map(order => (
                    <div key={order.id} style={{ border: '1.5px solid #f1f5f9', borderRadius: '24px', padding: '1.5rem', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.borderColor = '#a0d1f2'} onMouseLeave={e => e.currentTarget.style.borderColor = '#f1f5f9'}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                          <p style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>Order ID</p>
                          <p style={{ fontWeight: '900', fontSize: '1rem', color: '#1e293b' }}>#{order.id.slice(-8).toUpperCase()}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ background: '#dcfce7', color: '#166534', padding: '6px 14px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '800' }}>{order.status}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
                        {order.items?.map((item, i) => (
                          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                            <span style={{ color: '#475569' }}><strong style={{ color: '#1e293b' }}>{item.quantity}x</strong> {item.name}</span>
                            <span style={{ fontWeight: '700' }}>₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1.5px dashed #f1f5f9' }}>
                        <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Ordered on {new Date(order.orderDate).toLocaleDateString()}</span>
                        <div>
                          <span style={{ fontSize: '1.25rem', fontWeight: '900', color: '#10b981' }}>₹{order.totalAmount}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '1.5rem' }}>📍 Delivery Addresses</h2>
              <div style={{ border: '2px dashed #e2e8f0', borderRadius: '24px', padding: '2rem', textAlign: 'center', marginBottom: '1.5rem' }}>
                <p style={{ color: '#64748b', marginBottom: '1rem' }}>{user.address || 'No primary address set'}</p>
                <button className="btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '0.85rem' }}>+ Add New Address</button>
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
              <h3 style={{ fontWeight: '800' }}>Secure Payments</h3>
              <p style={{ color: '#64748b' }}>Your card information is stored locally and encrypted.</p>
              <button className="btn-primary" style={{ marginTop: '1.5rem', padding: '0.6rem 1.5rem' }}>Manage Cards</button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
