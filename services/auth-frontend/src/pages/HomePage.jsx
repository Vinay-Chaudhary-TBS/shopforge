import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function HomePage() {
  const { isAuthenticated, user } = useAuth()

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">ShopForge Auth</p>
          <h1>
            Secure authentication
            <br />
            for modern commerce
          </h1>
          <p className="hero-sub">
            JWT-based login, refresh tokens, profile management — wired to the
            ShopForge auth microservice.
          </p>

          <div className="hero-actions">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="btn btn-primary">
                  Go to profile
                </Link>
                <p className="welcome">
                  Signed in as <strong>{user?.email}</strong>
                </p>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary">
                  Create account
                </Link>
                <Link to="/login" className="btn btn-outline">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-card">
          <h3>API endpoints</h3>
          <ul className="endpoint-list">
            <li><code>POST /api/v1/auth/register</code></li>
            <li><code>POST /api/v1/auth/login</code></li>
            <li><code>POST /api/v1/auth/refresh</code></li>
            <li><code>GET  /api/v1/auth/me</code></li>
            <li><code>PATCH /api/v1/auth/me</code></li>
            <li><code>POST /api/v1/auth/change-password</code></li>
          </ul>
          <p className="muted">
            Backend: <code>http://localhost:8081</code>
          </p>
        </div>
      </section>
    </div>
  )
}
