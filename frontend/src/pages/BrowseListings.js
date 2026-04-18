import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function BrowseListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This hits the getApprovedListings controller we made earlier
    api.get('/gemstones')
      .then(({ data }) => setListings(data.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container page-content page-enter">
      {/* Header */}
      <div style={{ marginBottom: 40, textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>The Gem Marketplace</h1>
        <p style={{ color: 'var(--text-muted)' }}>Discover certified, high-quality gemstones from verified sellers.</p>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : listings.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 12 }}>💎</div>
          <h3>No gemstones available right now</h3>
          <p>Check back soon for new listings!</p>
        </div>
      ) : (
        /* The CSS Grid for Gem Cards */
        <div className="grid-3" style={{ gap: '28px' }}>
          {listings.map(gem => (
            <Link to={`/listings/${gem.id}`} key={gem.id} className="gem-card">
              
              {/* Image Placeholder */}
              <div className="gem-card-img-placeholder">
                💎
              </div>
              
              {/* Card Body */}
              <div className="gem-card-body">
                <div className="gem-card-type">{gem.type} • {gem.weight}ct</div>
                <div className="gem-card-name">{gem.name}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                  <div className="gem-card-price">${Number(gem.price).toLocaleString()}</div>
                  <span className="badge badge-muted" style={{ fontSize: 11 }}>View Details →</span>
                </div>
              </div>
              
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}