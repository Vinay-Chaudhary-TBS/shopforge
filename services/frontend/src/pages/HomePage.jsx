import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function HomePage() {
  const { isAuthenticated, user } = useAuth()

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">ShopForge</p>
          <h1>
            Commerce platform
            <br />
            microservices, one UI
          </h1>
          <p className="hero-sub">
            Unified frontend for authentication and the product catalog — backed by
            the ShopForge auth and product services.
          </p>

          <div className="hero-actions">
            <Link to="/catalog" className="btn btn-primary">
              Browse catalog
            </Link>
            {isAuthenticated ? (
              <Link to="/profile" className="btn btn-outline">
                Profile ({user?.email})
              </Link>
            ) : (
              <Link to="/login" className="btn btn-outline">
                Sign in
              </Link>
            )}
          </div>
        </div>

        <div className="hero-card">
          <h3>Services</h3>
          <ul className="endpoint-list">
            <li>
              <strong>Auth</strong> · <code>:8081</code>
              <br />
              <span className="muted">register, login, profile, JWT</span>
            </li>
            <li>
              <strong>Product</strong> · <code>:8082</code>
              <br />
              <span className="muted">catalog, categories, stock, reviews</span>
            </li>
          </ul>
          <p className="muted" style={{ marginTop: '1rem' }}>
            Frontend: <code>http://localhost:5173</code>
          </p>
        </div>
      </section>
    </div>
  )
}
