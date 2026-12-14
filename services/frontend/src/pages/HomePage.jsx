import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../pages/HomePage.css'
const FEATURES = [
  {
    icon: '🔐',
    title: 'Secure by default',
    text: 'JWT-based sessions with profile management and password rotation built in.',
  },
  {
    icon: '🗂️',
    title: 'Live catalog',
    text: 'Search, filter by category and status, and manage products in real time.',
  },
  {
    icon: '📦',
    title: 'Inventory aware',
    text: 'Track stock levels, adjust quantities, and surface low-stock products.',
  },
]

const STATS = [
  { value: '2', label: 'Services' },
  { value: 'REST', label: 'API' },
  { value: 'JWT', label: 'Auth' },
  { value: '24/7', label: 'Uptime' },
]

const SERVICES = [
  {
    icon: '🔑',
    name: 'Auth service',
    port: ':8081',
    desc: 'register · login · profile · JWT issuance',
  },
  {
    icon: '📦',
    name: 'Product service',
    port: ':8082',
    desc: 'catalog · categories · stock · reviews',
  },
]

export default function HomePage() {
  const { isAuthenticated, user } = useAuth()
  const displayName = user?.firstName || user?.email

  return (
    <div className="page home">
      {/* ---------- Hero ---------- */}
      <section className="hero hero-modern">
        <div className="hero-content">
          <Link to="/catalog" className="announce-pill">
            <span className="pill-dot" aria-hidden="true" />
            <span>Now live: product catalog</span>
            <span className="pill-arrow" aria-hidden="true">→</span>
          </Link>

          <h1 className="hero-title">
            One storefront.
            <br />
            <span className="hero-title-muted">Two microservices.</span>
          </h1>

          <p className="hero-sub">
            A unified, modern commerce experience — authentication and product
            catalog powered by dedicated backend services.
          </p>

          <div className="hero-actions">
            <Link to="/catalog" className="btn btn-primary btn-lg">
              Browse catalog
              <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
            {isAuthenticated ? (
              <Link to="/profile" className="btn btn-outline btn-lg">
                {displayName}
              </Link>
            ) : (
              <Link to="/login" className="btn btn-outline btn-lg">
                Sign in
              </Link>
            )}
          </div>

          <dl className="hero-stats hero-stats-modern">
            {STATS.map((s) => (
              <div key={s.label} className="stat">
                <dd>{s.value}</dd>
                <dt>{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <aside className="hero-card hero-card-modern">
          <div className="hero-card-head">
            <h3>Service map</h3>
            <span className="live-indicator">
              <span className="live-dot" aria-hidden="true" />
              live
            </span>
          </div>

          <ul className="endpoint-list endpoint-list-modern">
            {SERVICES.map((s) => (
              <li key={s.name}>
                <div className="endpoint-head">
                  <strong>
                    <span aria-hidden="true">{s.icon}</span> {s.name}
                  </strong>
                  <code>{s.port}</code>
                </div>
                <span className="muted">{s.desc}</span>
              </li>
            ))}
          </ul>

          <div className="hero-card-foot">
            <span className="muted">Frontend</span>
            <code>http://localhost:5173</code>
          </div>
        </aside>
      </section>

      {/* ---------- Features (bento) ---------- */}
      <section className="features-section" aria-label="Platform features">
        <div className="section-head">
          <p className="eyebrow">Why ShopForge</p>
          <h2>Everything you need. Nothing you don't.</h2>
        </div>

        <div className="features-grid features-grid-modern">
          {FEATURES.map((f) => (
            <article key={f.title} className="feature-card feature-card-modern">
              <span className="feature-icon" aria-hidden="true">
                {f.icon}
              </span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="cta-banner cta-banner-modern">
        <div className="cta-copy">
          <h2>Ready to start shopping?</h2>
          <p>Browse the catalog or create an account to manage products.</p>
        </div>
        <div className="cta-actions">
          <Link to="/catalog" className="btn btn-primary btn-lg">
            Explore products
            <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
          {!isAuthenticated && (
            <Link to="/register" className="btn btn-outline btn-lg">
              Create account
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}