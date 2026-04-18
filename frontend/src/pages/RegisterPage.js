import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'' });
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
  // Add the await keyword and pass the data object as the second argument
  await api.post('/auth/register/customer', {
    name: form.name,
    email: form.email,
    password: form.password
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
      <div className="auth-box">
        <div className="auth-logo"><h1>Gem<span>Market</span></h1></div>
        <div className="card" style={{ textAlign:'center' }}>
          <div style={{ fontSize:48, marginBottom:16 }}>💎</div>
          <h3 style={{ fontFamily:'var(--font-display)', marginBottom:8 }}>Check your inbox</h3>
          <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:24 }}>
            We've sent a verification link to <strong style={{ color:'var(--text-primary)' }}>{form.email}</strong>.
            Click the link to activate your account.
          </p>
          <Link to="/login" className="btn btn-secondary btn-full">Back to Sign In</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">
          <h1>Gem<span>Market</span></h1>
          <p>Create your account</p>
        </div>
        <div className="card">
          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
            {error && (
              <div style={{ background:'rgba(163,48,64,0.12)', border:'1px solid rgba(163,48,64,0.3)', borderRadius:'var(--radius)', padding:'12px 16px', color:'#fca5a5', fontSize:14 }}>
                {error}
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" name="name" placeholder="Jane Smith" value={form.name} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" name="password" placeholder="Min. 8 characters" value={form.password} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" name="confirmPassword" placeholder="••••••••" value={form.confirmPassword} onChange={handle} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
          <hr className="divider" />
          <p style={{ textAlign:'center', fontSize:14, color:'var(--text-muted)' }}>
            Already have an account? <Link to="/login" style={{ color:'var(--gold)' }}>Sign in</Link>
          </p>
          <p style={{ textAlign:'center', fontSize:13, color:'var(--text-muted)', marginTop:8 }}>
            Want to sell? <Link to="/register/seller" style={{ color:'var(--text-secondary)' }}>Apply as a seller</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
