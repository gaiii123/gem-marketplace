import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Helper to highlight the active menu item in gold
  const active = (path) => location.pathname.startsWith(path);

  const handleLogout = () => {
    logout(); // Clears context and local storage immediately
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <nav style={{
      borderBottom: '1px solid var(--border)',
      background: 'rgba(10,10,15,0.85)',
      backdropFilter: 'blur(16px)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div className="page-container" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', height:64 }}>
        
        {/* Logo */}
        <Link to="/" style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:400, letterSpacing:'0.06em' }}>
          Gem<span style={{ color:'var(--gold)' }}>Market</span>
        </Link>

        {/* Nav links */}
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <Link to="/listings" className="btn btn-ghost" style={{ color: active('/listings') ? 'var(--gold)' : undefined }}>
            Browse
          </Link>

          {/* GUEST VIEW */}
          {!user && <>
            <Link to="/login" className="btn btn-ghost">Sign In</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </>}

          {/* CUSTOMER VIEW */}
          {user?.role === 'customer' && <>
            <Link to="/account" className="btn btn-ghost" style={{ color: active('/account') ? 'var(--gold)' : undefined }}>
              Account
            </Link>
            <button onClick={handleLogout} className="btn btn-ghost">Sign Out</button>
          </>}

          {/* SELLER VIEW */}
          {user?.role === 'seller' && <>
            <Link to="/seller/dashboard" className="btn btn-ghost" style={{ color: active('/seller') ? 'var(--gold)' : undefined }}>
              Dashboard
            </Link>
            <button onClick={handleLogout} className="btn btn-ghost">Sign Out</button>
          </>}

          {/* ADMIN VIEW */}
          {user?.role === 'admin' && <>
            <Link to="/admin/dashboard" className="btn btn-ghost" style={{ color: active('/admin') ? 'var(--gold)' : undefined }}>
              Admin
            </Link>
            <button onClick={handleLogout} className="btn btn-ghost">Sign Out</button>
          </>}
        </div>
      </div>
    </nav>
  );
}