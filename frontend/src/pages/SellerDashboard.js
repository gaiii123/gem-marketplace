import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_BADGE = {
  approved:         { label:'Live',     cls:'badge-green'  },
  pending_approval: { label:'Pending',  cls:'badge-gold'   },
  rejected:         { label:'Rejected', cls:'badge-red'    },
  draft:            { label:'Draft',    cls:'badge-muted'  },
  sold:             { label:'Sold',     cls:'badge-violet' },
};

export default function SellerDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  const fetchListings = async () => {
    try {
      const { data } = await api.get('/gemstones/seller/my-listings');
      setListings(data.data);
    } catch (err) {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchListings(); }, []);

  const deleteListing = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await api.delete(`/gemstones/${id}`);
      toast.success('Listing deleted');
      // FIXED: Changed g._id to g.id
      setListings(l => l.filter(g => g.id !== id));
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  // Pending seller
  if (user.sellerStatus === 'pending') return (
    <div className="page-container page-content page-enter">
      <div className="card" style={{ textAlign:'center', maxWidth:500, margin:'80px auto' }}>
        <div style={{ fontSize:48, marginBottom:16 }}>⏳</div>
        <h2 style={{ fontFamily:'var(--font-display)', marginBottom:8 }}>Application Under Review</h2>
        <p style={{ color:'var(--text-muted)' }}>
          Your seller account is pending admin approval. We'll notify you by email within 2–3 business days.
        </p>
      </div>
    </div>
  );

  if (user.sellerStatus === 'rejected') return (
    <div className="page-container page-content page-enter">
      <div className="card" style={{ textAlign:'center', maxWidth:500, margin:'80px auto' }}>
        <div style={{ fontSize:48, marginBottom:16 }}>❌</div>
        <h2 style={{ fontFamily:'var(--font-display)', marginBottom:8 }}>Application Not Approved</h2>
        <p style={{ color:'var(--text-muted)' }}>Contact support for more information.</p>
      </div>
    </div>
  );

  return (
    <div className="page-container page-content page-enter">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:36, flexWrap:'wrap', gap:16 }}>
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', marginBottom:4 }}>My Listings</h1>
          <p style={{ color:'var(--text-muted)' }}>
            Welcome back, <span style={{ color:'var(--gold)' }}>{user.businessName || user.name}</span>
          </p>
        </div>
        <Link to="/seller/listings/new" className="btn btn-primary">+ New Listing</Link>
      </div>

      {/* Stats row */}
      <div className="grid-4" style={{ marginBottom:36 }}>
        {[
          { label:'Total',   value: listings.length,                                  color:'var(--text-primary)' },
          { label:'Live',    value: listings.filter(g=>g.status==='approved').length,  color:'#6ee7b7' },
          { label:'Pending', value: listings.filter(g=>g.status==='pending_approval').length, color:'var(--gold)' },
          { label:'Rejected',value: listings.filter(g=>g.status==='rejected').length,  color:'#fca5a5' },
        ].map(s => (
          <div key={s.label} className="card-elevated" style={{ padding:'20px 24px' }}>
            <div style={{ fontSize:'1.8rem', fontFamily:'var(--font-display)', color:s.color, fontWeight:500 }}>{s.value}</div>
            <div style={{ fontSize:12, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--text-muted)', marginTop:4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Listings table */}
      <div className="card" style={{ padding:0 }}>
        {loading ? (
          <div className="spinner" />
        ) : listings.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize:48, marginBottom:12 }}>💎</div>
            <h3>No listings yet</h3>
            <p>Create your first gemstone listing to get started.</p>
            <Link to="/seller/listings/new" className="btn btn-primary" style={{ marginTop:20 }}>+ Add Listing</Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Gemstone</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Added</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {listings.map(gem => {
                  const badge = STATUS_BADGE[gem.status] || STATUS_BADGE.draft;
                  const img = gem.images?.[0]?.url;
                  return (
                    // FIXED: Changed key={gem._id} to key={gem.id}
                    <tr key={gem.id}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                          {img
                            ? <img src={img} alt="" style={{ width:44, height:44, borderRadius:8, objectFit:'cover', border:'1px solid var(--border)' }} />
                            : <div style={{ width:44, height:44, borderRadius:8, background:'var(--bg-elevated)', display:'grid', placeItems:'center', fontSize:20 }}>💎</div>
                          }
                          <div>
                            <div style={{ color:'var(--text-primary)', fontWeight:500, fontSize:14 }}>{gem.name}</div>
                            <div style={{ fontSize:12, color:'var(--text-muted)' }}>{gem.weight} ct</div>
                          </div>
                        </div>
                      </td>
                      <td>{gem.type}</td>
                      <td style={{ color:'var(--gold-light)', fontWeight:500 }}>${Number(gem.price).toLocaleString()}</td>
                      <td><span className={`badge ${badge.cls}`}>{badge.label}</span></td>
                      <td>{new Date(gem.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display:'flex', gap:6, justifyContent:'flex-end' }}>
                          {/* FIXED: Changed gem._id to gem.id */}
                          <Link to={`/seller/listings/${gem.id}/edit`} className="btn btn-secondary btn-sm">Edit</Link>
                          <button
                            /* FIXED: Changed gem._id to gem.id */
                            onClick={() => deleteListing(gem.id, gem.name)}
                            disabled={deleting === gem.id}
                            className="btn btn-danger btn-sm"
                          >
                            {deleting === gem.id ? '…' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}