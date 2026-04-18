import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function SellerRegisterPage() {
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'', businessName:'', phone:'', bio:'' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    setLoading(true);
    try {
      await api.post('/auth/register/seller', {
  name: form.name,
  email: form.email,
  password: form.password,
  businessName: form.businessName,
  phone: form.phone,
  bio: form.bio,
});
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <div className="auth-page">
      <div className="auth-box" style={{ maxWidth:500 }}>
        <div className="auth-logo"><h1>Gem<span>Market</span></h1></div>
        <div className="card" style={{ textAlign:'center' }}>
          <div style={{ fontSize:48, marginBottom:16 }}>✨</div>
          <h3 style={{ fontFamily:'var(--font-display)', marginBottom:8 }}>Application Submitted</h3>
          <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:8 }}>
            Thank you for applying to sell on GemMarket. Please check your email to verify your address.
          </p>
          <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:24 }}>
            Our team will review your application within <strong style={{ color:'var(--text-primary)' }}>2–3 business days</strong>.
          </p>
          <Link to="/login" className="btn btn-secondary btn-full">Back to Sign In</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="auth-page" style={{ paddingTop:60, paddingBottom:60 }}>
      <div className="auth-box" style={{ maxWidth:520 }}>
        <div className="auth-logo">
          <h1>Gem<span>Market</span></h1>
          <p>Apply to become a seller</p>
        </div>
        <div className="card">
          {/* Steps indicator */}
          <div style={{ display:'flex', gap:8, marginBottom:28 }}>
            {['Account Details','Business Info'].map((s,i) => (
              <div key={i} style={{ flex:1, textAlign:'center', fontSize:12, color: i===0 ? 'var(--gold)' : 'var(--text-muted)' }}>
                <div style={{ height:3, background: i===0 ? 'var(--gold)' : 'var(--border)', borderRadius:2, marginBottom:6 }} />
                {s}
              </div>
            ))}
          </div>

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
            {error && (
              <div style={{ background:'rgba(163,48,64,0.12)', border:'1px solid rgba(163,48,64,0.3)', borderRadius:'var(--radius)', padding:'12px 16px', color:'#fca5a5', fontSize:14 }}>
                {error}
              </div>
            )}

            <p style={{ fontSize:12, fontWeight:500, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:-8 }}>Account Details</p>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" name="name" placeholder="Jane Smith" value={form.name} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" name="email" placeholder="you@business.com" value={form.email} onChange={handle} required />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" name="password" placeholder="Min. 8 chars" value={form.password} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm</label>
                <input className="form-input" type="password" name="confirmPassword" placeholder="••••••••" value={form.confirmPassword} onChange={handle} required />
              </div>
            </div>

            <hr className="divider" style={{ margin:'4px 0' }} />
            <p style={{ fontSize:12, fontWeight:500, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:-8 }}>Business Info</p>

            <div className="form-group">
              <label className="form-label">Business / Store Name</label>
              <input className="form-input" name="businessName" placeholder="Sapphire & Co." value={form.businessName} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone <span style={{ color:'var(--text-muted)', fontWeight:400 }}>(optional)</span></label>
              <input className="form-input" name="phone" placeholder="+1 555 000 0000" value={form.phone} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">About Your Business</label>
              <textarea className="form-textarea" name="bio" placeholder="Tell us about your gemstone expertise, sourcing, and experience…" value={form.bio} onChange={handle} style={{ minHeight:90 }} />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Submitting application…' : 'Submit Application'}
            </button>
          </form>

          <hr className="divider" />
          <p style={{ textAlign:'center', fontSize:14, color:'var(--text-muted)' }}>
            Already approved? <Link to="/login" style={{ color:'var(--gold)' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
