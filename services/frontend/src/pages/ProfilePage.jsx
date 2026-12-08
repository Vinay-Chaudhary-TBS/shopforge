import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'

export default function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setSaving(true)

    try {
      await updateProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || null,
      })
      setMessage('Profile updated successfully.')
      setEditing(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = () => {
    setForm({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    })
    setEditing(true)
    setMessage('')
    setError('')
  }

  if (!user) return null

  return (
    <div className="page profile-page">
      <div className="profile-header">
        <div className="profile-avatar large">
          {(user.firstName?.[0] || user.email?.[0] || '?').toUpperCase()}
        </div>
        <div>
          <h1>
            {user.firstName} {user.lastName}
          </h1>
          <p className="muted">{user.email}</p>
          <div className="badges">
            {(user.roles || []).map((role) => (
              <span key={role} className="badge">
                {role.replace('ROLE_', '')}
              </span>
            ))}
            <span className={`badge badge-status badge-${user.status?.toLowerCase()}`}>
              {user.status}
            </span>
          </div>
        </div>
      </div>

      <Alert type="success" message={message} onClose={() => setMessage('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="card">
        <div className="card-header">
          <h2>Profile details</h2>
          {!editing && (
            <button type="button" className="btn btn-outline btn-sm" onClick={startEdit}>
              Edit
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="form">
            <div className="form-row">
              <label className="field">
                <span>First name</span>
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="field">
                <span>Last name</span>
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>
            <label className="field">
              <span>Phone</span>
              <input name="phone" value={form.phone} onChange={handleChange} />
            </label>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="details-list">
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{user.phone || '—'}</dd>
            </div>
            <div>
              <dt>Email verified</dt>
              <dd>{user.emailVerified ? 'Yes' : 'No'}</dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : '—'}
              </dd>
            </div>
            <div>
              <dt>Last login</dt>
              <dd>
                {user.lastLoginAt
                  ? new Date(user.lastLoginAt).toLocaleString()
                  : '—'}
              </dd>
            </div>
          </dl>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Security</h2>
        </div>
        <p className="muted">Manage your password and session.</p>
        <Link to="/change-password" className="btn btn-outline">
          Change password
        </Link>
      </div>
    </div>
  )
}
