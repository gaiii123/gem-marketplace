import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/auth/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SellerRegisterPage from './pages/SellerRegisterPage';
import { ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage } from './pages/AuthHelperPages';
import SellerDashboard from './pages/SellerDashboard';
import ListingForm from './pages/ListingForm';
import AdminDashboard from './pages/AdminDashboard';
import BrowseListings from './pages/BrowseListings';
import '../src/styles/style.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#c9a84c', secondary: '#0a0a0f' } },
          }}
        />
        <Navbar />
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/" element={<Navigate to="/listings" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/register/seller" element={<SellerRegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          {/* Public Marketplace (Customer View) */}
          <Route path="/listings" element={<BrowseListings />} />

          {/* Public Marketplace (Customer View) */}
          <Route path="/listings" element={
            <div className="page-container page-content page-enter">
              <h1 style={{ fontFamily:'var(--font-display)', marginBottom:8 }}>Browse Gemstones</h1>
              <p style={{ color:'var(--text-muted)' }}>The public storefront is currently under construction.</p>
            </div>
          } />

          {/* Secure Seller Routes */}
          <Route path="/seller/dashboard" element={
            <ProtectedRoute roles={['seller']}>
              <SellerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/seller/listings/new" element={
            <ProtectedRoute roles={['seller']}>
              <ListingForm />
            </ProtectedRoute>
          } />
          <Route path="/seller/listings/:id/edit" element={
            <ProtectedRoute roles={['seller']}>
              <ListingForm />
            </ProtectedRoute>
          } />

          {/* Secure Admin Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* 404 Fallback */}
          <Route path="*" element={
            <div className="page-container page-content" style={{ textAlign:'center', paddingTop:80 }}>
              <h1 style={{ fontFamily:'var(--font-display)', color:'var(--text-muted)' }}>404</h1>
              <p style={{ color:'var(--text-muted)' }}>Page not found.</p>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;