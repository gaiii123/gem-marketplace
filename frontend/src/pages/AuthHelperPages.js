import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">
          <h1>Gem<span>Market</span></h1>
          <p>Reset your password</p>
        </div>
        <div className="card">
          {sent ? (
            <div style={{ textAlign:'center' }}>
              <div style={{ fontSize:40, marginBottom:16 }}>📬</div>
              <h3 style={{ fontFamily:'var(--font-display)', marginBottom:8 }}>Check your email</h3>
              <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:24 }}>
                If <strong style={{ color:'var(--text-primary)' }}>{email}</strong> is registered,
                we've sent a reset link. It expires in 1 hour.
              </p>
              <Link to="/login" className="btn btn-secondary btn-full">Back to Sign In</Link>
            </div>
          ) : (
            <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:20 }}>
              <p style={{ color:'var(--text-muted)', fontSize:14 }}>
                Enter your registered email and we'll send you a reset link.
              </p>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? 'Sending…' : 'Send Reset Link'}
              </button>
              <Link to="/login" style={{ textAlign:'center', fontSize:14, color:'var(--text-muted)' }}>
                ← Back to Sign In
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ password:'', confirmPassword:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    setLoading(true);
    try {
      await api.put(`/auth/reset-password/${token}`, { password: form.password });
      toast.success('Password reset! Please log in.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed — link may have expired');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">
          <h1>Gem<span>Market</span></h1>
          <p>Set a new password</p>
        </div>
        <div className="card">
          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {error && (
              <div style={{ background:'rgba(163,48,64,0.12)', border:'1px solid rgba(163,48,64,0.3)', borderRadius:'var(--radius)', padding:'12px 16px', color:'#fca5a5', fontSize:14 }}>
                {error}
              </div>
            )}
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input className="form-input" type="password" name="password" placeholder="Min. 8 characters" value={form.password} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" name="confirmPassword" placeholder="••••••••" value={form.confirmPassword} onChange={handle} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Resetting…' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function VerifyEmailPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [status, setStatus] = useState('verifying');

  useState(() => {
    api.get(`/auth/verify-email/${token}`)
      .then(({ data }) => {
        localStorage.setItem('gem_token', data.token);
        localStorage.setItem('gem_user', JSON.stringify(data.user));
        setStatus('success');
        setTimeout(() => navigate(
          data.user.role === 'admin' ? '/admin/dashboard' :
          data.user.role === 'seller' ? '/seller/dashboard' : '/listings'
        ), 2000);
      })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo"><h1>Gem<span>Market</span></h1></div>
        <div className="card" style={{ textAlign:'center' }}>
          {status === 'verifying' && <><div className="spinner" /><p style={{ color:'var(--text-muted)' }}>Verifying your email…</p></>}
          {status === 'success'   && <><div style={{ fontSize:48, marginBottom:12 }}>✅</div><h3 style={{ fontFamily:'var(--font-display)' }}>Email Verified!</h3><p style={{ color:'var(--text-muted)', marginTop:8 }}>Redirecting you now…</p></>}
          {status === 'error'     && <><div style={{ fontSize:48, marginBottom:12 }}>❌</div><h3 style={{ fontFamily:'var(--font-display)' }}>Link Invalid or Expired</h3><p style={{ color:'var(--text-muted)', margin:'8px 0 20px' }}>Please request a new verification email.</p><Link to="/login" className="btn btn-secondary">Back to Sign In</Link></>}
        </div>
      </div>
    </div>
  );
}
