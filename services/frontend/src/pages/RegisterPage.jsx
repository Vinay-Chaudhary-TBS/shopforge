import { useState, useMemo } from 'react'
import { Link, useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'
import './auth.css'

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Better practice than calling navigate during render
  if (isAuthenticated) {
    return <Navigate to="/profile" replace />
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await register({
        email: form.email.trim(),
        password: form.password,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || undefined,
      })
      navigate('/profile', { replace: true })
    } catch (err) {
      const data = err.response?.data
      if (data?.errors?.length) {
        setError(data.errors.map((f) => f.message).join('. '))
      } else {
        setError(data?.message || data?.error || 'Registration failed.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Simple password strength indicator
  const pwdStrength = useMemo(() => {
    let score = 0
    if (!form.password) return score
    if (form.password.length > 7) score++
    if (/[A-Z]/.test(form.password)) score++
    if (/[0-9]/.test(form.password)) score++
    if (/[^A-Za-z0-9]/.test(form.password)) score++
    return score
  }, [form.password])

  return (
    <div className="auth-layout">
      {/* LEFT: Brand / Value Prop */}
      <section className="auth-aside">
        <div className="auth-brand">
          <Link to="/" className="brand-logo">
            <span className="brand-icon">📦</span> ShopForge
          </Link>
        </div>
        
        <div className="auth-aside-content">
          <h2>Start selling smarter, not harder.</h2>
          <p>Join thousands of merchants managing their entire catalog, orders, and customers in one beautiful dashboard.</p>
          
          <ul className="auth-features">
            <li>
              <span className="check">✓</span>
              <div>
                <strong>Lightning fast setup</strong>
                <span>Launch your first product in minutes.</span>
              </div>
            </li>
            <li>
              <span className="check">✓</span>
              <div>
                <strong>Beautiful by default</strong>
                <span>Stunning product pages without any coding.</span>
              </div>
            </li>
            <li>
              <span className="check">✓</span>
              <div>
                <strong>Built to scale</strong>
                <span>Powerful tools as your business grows.</span>
              </div>
            </li>
          </ul>
        </div>

        <div className="auth-aside-footer">
          <div className="stack">
            <div className="avatar" />
            <div className="avatar" />
            <div className="avatar" />
          </div>
          <p>Trusted by 10,000+ creators</p>
        </div>
        
        {/* Decorative background */}
        <div className="auth-art" aria-hidden="true" />
      </section>

      {/* RIGHT: Form */}
      <main className="auth-main">
        <div className="auth-form-wrap">
          <header className="auth-header">
            <h1>Create an account</h1>
            <p className="muted">
              Already have one? <Link to="/login" className="text-link">Sign in</Link>
            </p>
          </header>

          <Alert type="error" message={error} onClose={() => setError('')} />

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field-row">
              <label className="field">
                <span className="field-label">First name</span>
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  placeholder="Jane"
                  required
                  autoComplete="given-name"
                />
              </label>
              <label className="field">
                <span className="field-label">Last name</span>
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                  required
                  autoComplete="family-name"
                />
              </label>
            </div>

            <label className="field">
              <span className="field-label">Email address</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </label>

            <label className="field">
              <span className="field-label">Phone <span className="optional">(optional)</span></span>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+1 555 000 0000"
                autoComplete="tel"
              />
            </label>

            <label className="field">
              <span className="field-label">Password</span>
              <div className="input-with-action">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="reveal-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {/* Optional password strength meter */}
              <div className="pwd-meter">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`pwd-bar ${form.password && pwdStrength >= step ? 'filled' : ''}`}
                  />
                ))}
              </div>
            </label>

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          
          <p className="terms-notice">
            By creating an account, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
          </p>
        </div>
      </main>
    </div>
  )
}