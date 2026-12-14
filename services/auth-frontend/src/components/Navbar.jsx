import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const displayName = user?.firstName || user?.email || 'Account'
  const initials = (
    user?.firstName?.[0] ||
    user?.email?.[0] ||
    '?'
  ).toUpperCase()

  const navClass = ({ isActive }) =>
    isActive ? 'nav-link is-active' : 'nav-link'

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon" aria-hidden="true">⚡</span>
          <span>ShopForge</span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          <NavLink to="/catalog" className={navClass}>
            Catalog
          </NavLink>
          <NavLink to="/categories" className={navClass}>
            Categories
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/profile" className={navClass}>
                Profile
              </NavLink>
              <NavLink to="/change-password" className={navClass}>
                Security
              </NavLink>
              <div className="nav-user" title={displayName}>
                <span className="nav-avatar" aria-hidden="true">
                  {initials}
                </span>
                <span className="nav-name">{displayName}</span>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Sign in
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}