// LoginPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import './LoginPage.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Keep your existing login API logic here
    // Example:
    // try {
    //   setSubmitting(true);
    //   await login(email, password);
    //   navigate('/');
    // } catch (err) {
    //   setError(err.message || 'Invalid credentials');
    // } finally {
    //   setSubmitting(false);
    // }
  };

  return (
    <div className="auth-shell">
      {/* Left branding panel (Ajio-style split layout) */}
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <Link to="/" className="auth-brand-logo">
            <span className="brand-mark">S</span>
            <span className="brand-word">ShopForge</span>
          </Link>
          <h2 className="auth-brand-headline">
            Style that<br />
            <em>speaks for you.</em>
          </h2>
          <p className="auth-brand-sub">
            Thousands of curated fashion picks, delivered to your door.
          </p>
          <div className="auth-brand-stats">
            <div>
              <strong>10K+</strong>
              <span>Products</span>
            </div>
            <div>
              <strong>500+</strong>
              <span>Brands</span>
            </div>
            <div>
              <strong>4.8★</strong>
              <span>Rating</span>
            </div>
          </div>
        </div>
        <div className="auth-brand-glow" aria-hidden="true" />
      </div>

      {/* Right form panel */}
      <div className="auth-form-panel">
        <div className="auth-card-modern">
          <div className="auth-header">
            <span className="auth-eyebrow">Account</span>
            <h1>Welcome back</h1>
            <p className="muted">Sign in to continue shopping</p>
          </div>

          {error && (
            <Alert type="error" message={error} onClose={() => setError('')} />
          )}

          <form onSubmit={handleSubmit} className="form-modern">
            <label className="field-modern">
              <span>Email address</span>
              <div className="input-wrap">
                <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </div>
            </label>

            <label className="field-modern">
              <div className="field-label-row">
                <span>Password</span>
                <Link to="/forgot-password" className="forgot-link">
                  Forgot?
                </Link>
              </div>
              <div className="input-wrap">
                <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="4" y="10" width="16" height="10" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.4 5.1A9.7 9.7 0 0 1 12 4.8c5 0 9 4.2 9 7.2 0 1.2-.6 2.4-1.6 3.5M6.2 6.2C4.2 7.7 3 9.7 3 12c0 3 4 7.2 9 7.2 1.4 0 2.7-.3 3.8-.9" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M2 12s3.6-7.2 10-7.2S22 12 22 12s-3.6 7.2-10 7.2S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </label>

            <button
              type="submit"
              className="btn-modern btn-modern-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="btn-spinner" /> Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or continue with</span>
          </div>

          <div className="social-row">
            <button type="button" className="social-btn" aria-label="Continue with Google">
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.4-4.7 3.4-8Z" />
                <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2.1v2.8A11 11 0 0 0 12 23Z" />
                <path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.6-2.8Z" />
                <path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.1 7.1l3.6 2.8C6.6 7.4 9.1 5.4 12 5.4Z" />
              </svg>
              Google
            </button>
            <button type="button" className="social-btn" aria-label="Continue with Apple">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.4 12.9c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.9-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3.1 2.4 1.2-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.6-1-2.7-3.8ZM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.9-1 2.9 1.1.1 2.2-.6 2.8-1.4Z" />
              </svg>
              Apple
            </button>
          </div>

          <p className="auth-footer-modern">
            New to ShopForge? <Link to="/register">Create an account</Link>
          </p>
        </div>

        <p className="auth-legal">
          By signing in you agree to our <a href="#">Terms</a> &amp; <a href="#">Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}

export default LoginPage;