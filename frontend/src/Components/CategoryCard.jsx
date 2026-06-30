import { Link } from 'react-router-dom';

export default function CategoryCard({ category }) {
  return (
    <Link to={`/products?category=${category.name}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className="category-card" style={{
        textAlign: 'center',
        padding: '1.5rem 1rem',
        background: 'white',
        borderRadius: '24px',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
        transition: 'all 0.3s ease',
        border: '1px solid #f1f5f9',
        cursor: 'pointer'
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' }}>
          {category.image || '📦'}
        </div>
        <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#1e293b' }}>{category.name}</div>
      </div>
    </Link>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div style={{ padding: '1.5rem', background: 'white', borderRadius: '24px', border: '1px solid #f1f5f9', textAlign: 'center' }}>
      <div style={{ width: '50px', height: '50px', background: '#f8fafc', borderRadius: '50%', margin: '0 auto 10px' }}></div>
      <div style={{ height: '15px', width: '60px', background: '#f8fafc', margin: '0 auto', borderRadius: '4px' }}></div>
    </div>
  );
}
