import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">⚡</span>
          ShopForge
        </Link>

        <nav className="nav-links">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-link">
                Profile
              </Link>
              <Link to="/change-password" className="nav-link">
                Security
              </Link>
              <div className="nav-user">
                <span className="nav-avatar">
                  {(user?.firstName?.[0] || user?.email?.[0] || '?').toUpperCase()}
                </span>
                <span className="nav-name">
                  {user?.firstName || user?.email}
                </span>
              </div>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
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
