import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const tabs = ['Overview', 'Pending Sellers', 'All Sellers', 'Pending Listings', 'All Listings'];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals & Actions State
  const [rejectModal, setRejectModal] = useState(null); // { id, type }
  const [rejectReason, setRejectReason] = useState('');
  const [viewModal, setViewModal] = useState(null); // Holds the selected gemstone object
  const [actionLoading, setActionLoading] = useState(null);

  const fetchData = async (tab) => {
    setLoading(true);
    try {
      if (tab === 'Overview') {
        const { data: d } = await api.get('/admin/dashboard');
        setStats(d.data);
      } else if (tab === 'Pending Sellers') {
        const { data: d } = await api.get('/admin/sellers/pending');
        setData(d.data);
      } else if (tab === 'All Sellers') {
        const { data: d } = await api.get('/admin/sellers');
        setData(d.data);
      } else if (tab === 'Pending Listings') {
        const { data: d } = await api.get('/admin/listings/pending');
        setData(d.data);
      } else if (tab === 'All Listings') {
        const { data: d } = await api.get('/admin/listings');
        setData(d.data);
      }
    } catch { 
      toast.error('Failed to load data'); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchData(activeTab); }, [activeTab]);

  const switchTab = (t) => { setActiveTab(t); setData([]); };

  const approveSeller = async (id) => {
    setActionLoading(id + 'approve');
    try {
      await api.put(`/admin/sellers/${id}/approve`);
      toast.success('Seller approved — they will receive an email');
      fetchData(activeTab);
    } catch { toast.error('Action failed'); }
    finally { setActionLoading(null); }
  };

  const rejectSeller = async () => {
    if (!rejectReason.trim()) return toast.error('Please provide a reason');
    setActionLoading(rejectModal.id + 'reject');
    try {
      await api.put(`/admin/sellers/${rejectModal.id}/reject`, { reason: rejectReason });
      toast.success('Seller rejected');
      setRejectModal(null); setRejectReason('');
      fetchData(activeTab);
    } catch { toast.error('Action failed'); }
    finally { setActionLoading(null); }
  };

  const approveListing = async (id) => {
    setActionLoading(id + 'approve');
    try {
      await api.put(`/admin/listings/${id}/approve`);
      toast.success('Listing approved — now live');
      fetchData(activeTab);
    } catch { toast.error('Action failed'); }
    finally { setActionLoading(null); }
  };

  const rejectListing = async () => {
    if (!rejectReason.trim()) return toast.error('Please provide a reason');
    setActionLoading(rejectModal.id + 'reject');
    try {
      await api.put(`/admin/listings/${rejectModal.id}/reject`, { reason: rejectReason });
      toast.success('Listing rejected');
      setRejectModal(null); setRejectReason('');
      fetchData(activeTab);
    } catch { toast.error('Action failed'); }
    finally { setActionLoading(null); }
  };

  const SELLER_STATUS_BADGE = {
    pending:  'badge-gold', approved: 'badge-green', rejected: 'badge-red',
  };
  const LISTING_STATUS_BADGE = {
    approved: 'badge-green', pending_approval: 'badge-gold',
    rejected: 'badge-red', draft: 'badge-muted', sold: 'badge-violet',
  };

  return (
    <div className="page-container page-content page-enter">
      {/* Header */}
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontFamily:'var(--font-display)' }}>Admin Dashboard</h1>
        <p style={{ color:'var(--text-muted)' }}>Manage sellers, listings, and platform activity</p>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:4, borderBottom:'1px solid var(--border)', marginBottom:32, flexWrap:'wrap' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => switchTab(t)} className="btn btn-ghost"
            style={{
              borderBottom: activeTab === t ? '2px solid var(--gold)' : '2px solid transparent',
              borderRadius:0, color: activeTab === t ? 'var(--gold)' : 'var(--text-muted)',
              paddingBottom:12,
            }}>
            {t}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner" /> : (<>

        {/* ── Overview ─────────────────────────────────────────────── */}
        {activeTab === 'Overview' && stats && (
          <div style={{ display:'flex', flexDirection:'column', gap:28 }}>
            <div className="grid-3">
              {[
                { label:'Total Customers', value: stats.customers.total, icon:'👤', color:'var(--text-primary)' },
                { label:'Total Sellers',   value: stats.sellers.total,   icon:'🏪', color:'var(--text-primary)' },
                { label:'Total Listings',  value: stats.listings.total,  icon:'💎', color:'var(--text-primary)' },
                { label:'Pending Sellers', value: stats.sellers.pending, icon:'⏳', color:'var(--gold)' },
                { label:'Pending Listings',value: stats.listings.pending,icon:'📋', color:'var(--gold)' },
                { label:'Live Listings',   value: stats.listings.approved, icon:'✅', color:'#6ee7b7' },
              ].map(s => (
                <div key={s.label} className="card-elevated" style={{ padding:'24px 28px', display:'flex', alignItems:'center', gap:16 }}>
                  <span style={{ fontSize:28 }}>{s.icon}</span>
                  <div>
                    <div style={{ fontSize:'1.8rem', fontFamily:'var(--font-display)', color:s.color, fontWeight:500, lineHeight:1 }}>{s.value}</div>
                    <div style={{ fontSize:12, letterSpacing:'0.07em', textTransform:'uppercase', color:'var(--text-muted)', marginTop:4 }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
            {(stats.sellers.pending > 0 || stats.listings.pending > 0) && (
              <div style={{ background:'rgba(201,168,76,0.06)', border:'1px solid rgba(201,168,76,0.2)', borderRadius:'var(--radius)', padding:'16px 20px', display:'flex', gap:24, flexWrap:'wrap' }}>
                <span style={{ fontSize:14, color:'var(--gold)', fontWeight:500 }}>⚠ Action Required</span>
                {stats.sellers.pending > 0 && <span style={{ fontSize:14, color:'var(--text-secondary)' }}>{stats.sellers.pending} seller{stats.sellers.pending>1?'s':''} pending approval</span>}
                {stats.listings.pending > 0 && <span style={{ fontSize:14, color:'var(--text-secondary)' }}>{stats.listings.pending} listing{stats.listings.pending>1?'s':''} pending review</span>}
              </div>
            )}
          </div>
        )}

        {/* ── Seller tables ─────────────────────────────────────────── */}
        {(activeTab === 'Pending Sellers' || activeTab === 'All Sellers') && (
          <div className="card" style={{ padding:0 }}>
            {data.length === 0 ? (
              <div className="empty-state"><h3>No sellers found</h3></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Seller</th>
                      <th>Business</th>
                      <th>Applied</th>
                      <th>Status</th>
                      {activeTab === 'Pending Sellers' && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map(seller => (
                      <tr key={seller.id}>
                        <td>
                          <div style={{ color:'var(--text-primary)', fontWeight:500, fontSize:14 }}>{seller.name}</div>
                          <div style={{ fontSize:12, color:'var(--text-muted)' }}>{seller.email}</div>
                        </td>
                        <td>{seller.businessName || '—'}</td>
                        <td style={{ fontSize:13 }}>{new Date(seller.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${SELLER_STATUS_BADGE[seller.sellerStatus]}`}>
                            {seller.sellerStatus}
                          </span>
                        </td>
                        {activeTab === 'Pending Sellers' && (
                          <td>
                            <div style={{ display:'flex', gap:6 }}>
                              <button
                                onClick={() => approveSeller(seller.id)}
                                disabled={actionLoading === seller.id + 'approve'}
                                className="btn btn-sm"
                                style={{ background:'rgba(45,138,94,0.15)', color:'#6ee7b7', border:'1px solid rgba(45,138,94,0.3)' }}
                              >
                                {actionLoading === seller.id + 'approve' ? '…' : 'Approve'}
                              </button>
                              <button
                                onClick={() => { setRejectModal({ id: seller.id, type:'seller' }); setRejectReason(''); }}
                                className="btn btn-danger btn-sm"
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Listing tables ────────────────────────────────────────── */}
        {(activeTab === 'Pending Listings' || activeTab === 'All Listings') && (
          <div className="card" style={{ padding:0 }}>
            {data.length === 0 ? (
              <div className="empty-state"><h3>No listings found</h3></div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Gemstone</th>
                      <th>Seller</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      {activeTab === 'Pending Listings' && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map(gem => (
                      <tr key={gem.id}>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                            {gem.images?.[0]?.url
                              ? <img src={gem.images[0].url} alt="" style={{ width:40, height:40, borderRadius:6, objectFit:'cover', border:'1px solid var(--border)' }} />
                              : <div style={{ width:40, height:40, borderRadius:6, background:'var(--bg-elevated)', display:'grid', placeItems:'center', fontSize:18 }}>💎</div>
                            }
                            <div>
                              <div style={{ color:'var(--text-primary)', fontWeight:500, fontSize:14 }}>{gem.name}</div>
                              <div style={{ fontSize:12, color:'var(--text-muted)' }}>{gem.type} · {gem.weight}ct</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize:14 }}>{gem.seller?.name}</div>
                          <div style={{ fontSize:12, color:'var(--text-muted)' }}>{gem.seller?.businessName}</div>
                        </td>
                        <td style={{ color:'var(--gold-light)', fontWeight:500 }}>${Number(gem.price).toLocaleString()}</td>
                        <td>
                          <span className={`badge ${LISTING_STATUS_BADGE[gem.status] || 'badge-muted'}`}>
                            {gem.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td style={{ fontSize:13 }}>{new Date(gem.createdAt).toLocaleDateString()}</td>
                        {activeTab === 'Pending Listings' && (
                          <td>
                            <div style={{ display:'flex', gap:6 }}>
                              <button 
                                onClick={() => setViewModal(gem)} 
                                className="btn btn-secondary btn-sm"
                              >
                                View
                              </button>
                              <button
                                onClick={() => approveListing(gem.id)}
                                disabled={actionLoading === gem.id + 'approve'}
                                className="btn btn-sm"
                                style={{ background:'rgba(45,138,94,0.15)', color:'#6ee7b7', border:'1px solid rgba(45,138,94,0.3)' }}
                              >
                                {actionLoading === gem.id + 'approve' ? '…' : 'Approve'}
                              </button>
                              <button
                                onClick={() => { setRejectModal({ id: gem.id, type:'listing' }); setRejectReason(''); }}
                                className="btn btn-danger btn-sm"
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </>)}

      {/* ── View Details Modal ────────────────────────────────────── */}
      {viewModal && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', zIndex:200,
          display:'grid', placeItems:'center', padding:24, overflowY:'auto'
        }} onClick={(e) => e.target === e.currentTarget && setViewModal(null)}>
          
          <div className="card" style={{ maxWidth: 700, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 4 }}>{viewModal.name}</h2>
                <p style={{ color: 'var(--text-muted)' }}>Sold by <span style={{ color:'var(--gold)' }}>{viewModal.seller?.businessName || viewModal.seller?.name}</span></p>
              </div>
              <button onClick={() => setViewModal(null)} className="btn btn-ghost" style={{ fontSize: 20 }}>×</button>
            </div>

            {/* Images */}
            {viewModal.images && viewModal.images.length > 0 && (
              <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid var(--border)' }}>
                {viewModal.images.map((img, i) => (
                  <img key={i} src={img.url} alt="" style={{ height: 120, width: 120, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }} />
                ))}
              </div>
            )}

            {/* Details Grid */}
            <div className="grid-2" style={{ gap: 32, marginBottom: 24 }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>The 4Cs</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 14 }}>
                  <div><span style={{ color: 'var(--text-muted)' }}>Weight:</span> {viewModal.weight}ct</div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Color:</span> {viewModal.color}</div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Cut:</span> {viewModal.cut}</div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Clarity:</span> {viewModal.clarity}</div>
                </div>
              </div>

              <div>
                <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>Certification & Origin</p>
                <div style={{ display: 'grid', gap: 8, fontSize: 14 }}>
                  <div><span style={{ color: 'var(--text-muted)' }}>Origin:</span> {viewModal.origin || 'Not specified'}</div>
                  {viewModal.certification?.hasCertification ? (
                    <div style={{ background: 'rgba(45,138,94,0.1)', padding: '8px 12px', borderRadius: 6, border: '1px solid rgba(45,138,94,0.2)' }}>
                      <span style={{ color: '#6ee7b7', fontWeight: 500 }}>Certified by {viewModal.certification.lab}</span>
                      <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>Report: {viewModal.certification.reportNumber}</div>
                    </div>
                  ) : (
                    <div style={{ color: 'var(--text-muted)' }}>No certification provided.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 32 }}>
              <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>Description</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {viewModal.description || 'No description provided.'}
              </p>
            </div>

            {/* Footer Actions */}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 20, borderTop: '1px solid var(--border)' }}>
              <button 
                onClick={() => {
                  setRejectModal({ id: viewModal.id, type: 'listing' });
                  setRejectReason('');
                  setViewModal(null);
                }} 
                className="btn btn-danger"
              >
                Reject Listing
              </button>
              <button 
                onClick={() => {
                  approveListing(viewModal.id);
                  setViewModal(null);
                }} 
                className="btn btn-primary"
              >
                Approve Listing
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── Reject Modal ──────────────────────────────────────────── */}
      {rejectModal && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', zIndex:200,
          display:'grid', placeItems:'center', padding:24,
        }} onClick={(e) => e.target === e.currentTarget && setRejectModal(null)}>
          <div className="card" style={{ maxWidth:460, width:'100%' }}>
            <h3 style={{ fontFamily:'var(--font-display)', marginBottom:8 }}>Reject {rejectModal.type === 'seller' ? 'Seller' : 'Listing'}</h3>
            <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:20 }}>
              Please provide a reason — this will be sent to the {rejectModal.type}.
            </p>
            <div className="form-group" style={{ marginBottom:20 }}>
              <label className="form-label">Reason</label>
              <textarea
                className="form-textarea"
                placeholder="e.g. Insufficient business documentation…"
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                style={{ minHeight:100 }}
              />
            </div>
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
              <button onClick={() => setRejectModal(null)} className="btn btn-secondary">Cancel</button>
              <button
                onClick={rejectModal.type === 'seller' ? rejectSeller : rejectListing}
                disabled={actionLoading !== null}
                className="btn btn-danger"
              >
                {actionLoading ? 'Rejecting…' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}