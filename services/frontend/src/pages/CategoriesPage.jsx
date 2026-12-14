import { useEffect, useMemo, useState } from 'react'
import { categoryService } from '../services/productService'
import Alert from '../components/Alert'
import './categories.css'

const empty = { name: '', slug: '', description: '', parentId: '', sortOrder: 0, active: true }

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [query, setQuery] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await categoryService.list()
      setCategories(data || [])
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
  }

  const resetForm = () => {
    setForm(empty)
    setEditingId(null)
  }

  const startEdit = (c) => {
    setEditingId(c.id)
    setForm({
      name: c.name || '',
      slug: c.slug || '',
      description: c.description || '',
      parentId: c.parentId || '',
      sortOrder: c.sortOrder ?? 0,
      active: c.active !== false,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')
    const payload = {
      name: form.name.trim(),
      slug: form.slug || undefined,
      description: form.description || undefined,
      parentId: form.parentId || undefined,
      sortOrder: Number(form.sortOrder) || 0,
      active: form.active,
    }
    try {
      if (editingId) {
        await categoryService.update(editingId, payload)
        setMessage('Category updated')
      } else {
        await categoryService.create(payload)
        setMessage('Category created')
      }
      resetForm()
      await load()
    } catch (err) {
      setError(err.friendlyMessage || 'Save failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return
    setError('')
    try {
      await categoryService.remove(id)
      setMessage('Category deleted')
      if (editingId === id) resetForm()
      await load()
    } catch (err) {
      setError(err.friendlyMessage || 'Delete failed')
    }
  }

  // Build lookup for parent names
  const byId = useMemo(() => {
    const m = new Map()
    categories.forEach((c) => m.set(c.id, c))
    return m
  }, [categories])

  const filtered = useMemo(() => {
    if (!query.trim()) return categories
    const q = query.toLowerCase()
    return categories.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.slug?.toLowerCase().includes(q),
    )
  }, [categories, query])

  const activeCount = categories.filter((c) => c.active).length

  return (
    <div className="categories">
      {/* HERO */}
      <section className="categories-hero">
        <div>
          <p className="eyebrow">Taxonomy</p>
          <h1>Categories</h1>
          <p className="lede">
            Organize your product catalog into a clean, navigable structure.
          </p>
          <div className="hero-stats">
            <div className="stat">
              <strong>{categories.length}</strong>
              <span>total</span>
            </div>
            <div className="stat">
              <strong>{activeCount}</strong>
              <span>active</span>
            </div>
            <div className="stat">
              <strong>{categories.length - activeCount}</strong>
              <span>inactive</span>
            </div>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orb art-orb-1" />
          <div className="art-orb art-orb-2" />
          <div className="art-tree">
            <div className="tree-node tree-root" />
            <div className="tree-node tree-child tree-child-1" />
            <div className="tree-node tree-child tree-child-2" />
            <div className="tree-node tree-child tree-child-3" />
          </div>
        </div>
      </section>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={message} onClose={() => setMessage('')} />

      <div className="categories-layout">
        {/* FORM PANEL */}
        <form className="cat-form" onSubmit={handleSubmit}>
          <header className="cat-form-head">
            <h2>{editingId ? 'Edit category' : 'New category'}</h2>
            {editingId && (
              <span className="editing-badge">Editing</span>
            )}
          </header>

          <label className="field">
            <span className="field-label">Name <em>*</em></span>
            <input
              value={form.name}
              onChange={set('name')}
              required
              maxLength={150}
              placeholder="e.g. Electronics"
            />
          </label>

          <label className="field">
            <span className="field-label">Slug</span>
            <input
              value={form.slug}
              onChange={set('slug')}
              placeholder="auto-generated from name if empty"
            />
          </label>

          <label className="field">
            <span className="field-label">Parent</span>
            <div className="select-wrap">
              <select value={form.parentId} onChange={set('parentId')}>
                <option value="">— Root category —</option>
                {categories
                  .filter((c) => c.id !== editingId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
              </select>
            </div>
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field-label">Sort order</span>
              <input type="number" value={form.sortOrder} onChange={set('sortOrder')} />
            </label>
            <label className="field toggle-field">
              <span className="field-label">Status</span>
              <button
                type="button"
                role="switch"
                aria-checked={form.active}
                className={`toggle ${form.active ? 'on' : ''}`}
                onClick={() => setForm((f) => ({ ...f, active: !f.active }))}
              >
                <span className="toggle-knob" />
                <span className="toggle-text">{form.active ? 'Active' : 'Inactive'}</span>
              </button>
            </label>
          </div>

          <label className="field">
            <span className="field-label">Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={set('description')}
              placeholder="Optional — a short description of what belongs here"
            />
          </label>

          <div className="form-actions">
            {editingId && (
              <button type="button" className="btn btn-ghost" onClick={resetForm}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : editingId ? 'Update category' : 'Create category'}
            </button>
          </div>
        </form>

        {/* LIST PANEL */}
        <section className="cat-list">
          <header className="cat-list-head">
            <h2>All categories</h2>
            <div className="cat-search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21 21l-4.3-4.3M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                placeholder="Filter categories…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </header>

          {loading ? (
            <div className="cat-skeleton">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="cat-skel-row">
                  <div className="sk-dot" />
                  <div className="sk-lines">
                    <div className="sk-line" />
                    <div className="sk-line short" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="cat-empty">
              <div className="cat-empty-orb" aria-hidden="true">🗂️</div>
              <h3>{categories.length === 0 ? 'No categories yet' : 'No matches'}</h3>
              <p>
                {categories.length === 0
                  ? 'Create your first category using the form on the left.'
                  : 'Try a different search term.'}
              </p>
            </div>
          ) : (
            <ul className="cat-items">
              {filtered.map((c) => {
                const parent = c.parentId ? byId.get(c.parentId) : null
                const isEditing = editingId === c.id
                return (
                  <li key={c.id} className={`cat-item ${isEditing ? 'is-editing' : ''}`}>
                    <div className="cat-avatar" aria-hidden="true">
                      {c.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>

                    <div className="cat-info">
                      <div className="cat-title-row">
                        <span className="cat-name">{c.name}</span>
                        <span className={`status-pill ${c.active ? 'status-on' : 'status-off'}`}>
                          {c.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="cat-meta">
                        <code>{c.slug || '—'}</code>
                        {parent && (
                          <>
                            <span className="sep">·</span>
                            <span className="muted">under {parent.name}</span>
                          </>
                        )}
                        {c.sortOrder != null && c.sortOrder !== 0 && (
                          <>
                            <span className="sep">·</span>
                            <span className="muted">order {c.sortOrder}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="cat-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => startEdit(c)}
                        aria-label={`Edit ${c.name}`}
                        title="Edit"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => handleDelete(c.id)}
                        aria-label={`Delete ${c.name}`}
                        title="Delete"
                      >
                        🗑
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}