import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // 1. Send the login request
      const { data } = await api.post('/auth/login', {
        email: form.email,
        password: form.password
      });

      const user = data.user;
      const token = data.token; // Make sure to grab the token too!

      // 2. CRITICAL FIX: Tell the AuthContext that the user is logged in
      login(user, token); 

      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);

      // 3. Now that context is updated, ProtectedRoute will let them pass
      if (user.role === 'admin')  return navigate('/admin/dashboard');
      if (user.role === 'seller') return navigate('/seller/dashboard');
      if (user.role === 'customer') return navigate('/listings');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">
          <h1>Gem<span>Market</span></h1>
          <p>Sign in to your account</p>
        </div>

        <div className="card">
          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {error && (
              <div style={{ background:'rgba(163,48,64,0.12)', border:'1px solid rgba(163,48,64,0.3)', borderRadius:'var(--radius)', padding:'12px 16px', color:'#fca5a5', fontSize:14 }}>
                {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email" name="email"
                placeholder="you@example.com"
                value={form.email} onChange={handle} required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password" name="password"
                placeholder="••••••••"
                value={form.password} onChange={handle} required
              />
              <div style={{ textAlign:'right', marginTop:4 }}>
                <Link to="/forgot-password" style={{ fontSize:13, color:'var(--gold)', textDecoration:'none' }}>
                  Forgot password?
                </Link>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <hr className="divider" />

          <p style={{ textAlign:'center', fontSize:14, color:'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color:'var(--gold)' }}>Create one</Link>
          </p>
          <p style={{ textAlign:'center', fontSize:13, color:'var(--text-muted)', marginTop:8 }}>
            Want to sell?{' '}
            <Link to="/register/seller" style={{ color:'var(--text-secondary)' }}>Apply as a seller</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
