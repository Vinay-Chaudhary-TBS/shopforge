import { useEffect, useState } from 'react'
import { categoryService } from '../services/productService'
import Alert from '../components/Alert'

const empty = { name: '', slug: '', description: '', parentId: '', sortOrder: 0, active: true }

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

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

  useEffect(() => {
    load()
  }, [])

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

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p className="muted">Organize the product catalog</p>
        </div>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={message} onClose={() => setMessage('')} />

      <div className="two-col">
        <form className="form card form-card" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit category' : 'New category'}</h2>
          <label className="field">
            <span>Name *</span>
            <input value={form.name} onChange={set('name')} required maxLength={150} />
          </label>
          <label className="field">
            <span>Slug</span>
            <input value={form.slug} onChange={set('slug')} placeholder="auto from name if empty" />
          </label>
          <label className="field">
            <span>Parent</span>
            <select value={form.parentId} onChange={set('parentId')}>
              <option value="">— Root —</option>
              {categories
                .filter((c) => c.id !== editingId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="field">
            <span>Sort order</span>
            <input type="number" value={form.sortOrder} onChange={set('sortOrder')} />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea rows={3} value={form.description} onChange={set('description')} />
          </label>
          <label className="field checkbox-field">
            <input type="checkbox" checked={form.active} onChange={set('active')} />
            <span>Active</span>
          </label>
          <div className="form-actions">
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : editingId ? 'Update' : 'Create'}
            </button>
          </div>
        </form>

        <div className="card">
          <h2>All categories</h2>
          {loading ? (
            <div className="app-loading compact">
              <div className="spinner" />
            </div>
          ) : categories.length === 0 ? (
            <p className="muted">No categories yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Active</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>
                        <code>{c.slug}</code>
                      </td>
                      <td>{c.active ? 'Yes' : 'No'}</td>
                      <td className="row-actions">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(c)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
