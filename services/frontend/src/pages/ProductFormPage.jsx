import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { productService, categoryService } from '../services/productService'
import Alert from '../components/Alert'

const emptyForm = {
  sku: '',
  name: '',
  slug: '',
  description: '',
  shortDescription: '',
  categoryId: '',
  brand: '',
  basePrice: '',
  compareAtPrice: '',
  currency: 'USD',
  status: 'DRAFT',
  stockQuantity: 0,
  trackInventory: true,
  imageUrl: '',
  tags: '',
}

export default function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    categoryService
      .list()
      .then((res) => setCategories(res.data || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!isEdit) return
    setLoading(true)
    productService
      .getById(id)
      .then(({ data }) => {
        setForm({
          sku: data.sku || '',
          name: data.name || '',
          slug: data.slug || '',
          description: data.description || '',
          shortDescription: data.shortDescription || '',
          categoryId: data.categoryId || '',
          brand: data.brand || '',
          basePrice: data.basePrice ?? '',
          compareAtPrice: data.compareAtPrice ?? '',
          currency: data.currency || 'USD',
          status: data.status || 'DRAFT',
          stockQuantity: data.stockQuantity ?? 0,
          trackInventory: data.trackInventory !== false,
          imageUrl: data.imageUrl || '',
          tags: (data.tags || []).join(', '),
        })
      })
      .catch((err) => setError(err.friendlyMessage || 'Failed to load product'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    try {
      if (isEdit) {
        const payload = {
          name: form.name,
          slug: form.slug || undefined,
          description: form.description || undefined,
          shortDescription: form.shortDescription || undefined,
          categoryId: form.categoryId || undefined,
          brand: form.brand || undefined,
          basePrice: form.basePrice !== '' ? Number(form.basePrice) : undefined,
          compareAtPrice: form.compareAtPrice !== '' ? Number(form.compareAtPrice) : undefined,
          currency: form.currency,
          status: form.status,
          stockQuantity: Number(form.stockQuantity),
          trackInventory: form.trackInventory,
          imageUrl: form.imageUrl || undefined,
          tags,
        }
        await productService.update(id, payload)
        navigate(`/products/${id}`)
      } else {
        const payload = {
          sku: form.sku.trim(),
          name: form.name.trim(),
          slug: form.slug || undefined,
          description: form.description || undefined,
          shortDescription: form.shortDescription || undefined,
          categoryId: form.categoryId || undefined,
          brand: form.brand || undefined,
          basePrice: Number(form.basePrice),
          compareAtPrice: form.compareAtPrice !== '' ? Number(form.compareAtPrice) : undefined,
          currency: form.currency,
          status: form.status,
          stockQuantity: Number(form.stockQuantity) || 0,
          trackInventory: form.trackInventory,
          imageUrl: form.imageUrl || undefined,
          tags,
        }
        const { data } = await productService.create(payload)
        navigate(`/products/${data.id}`)
      }
    } catch (err) {
      const fieldErrors = err.response?.data?.errors
      if (fieldErrors?.length) {
        setError(fieldErrors.map((fe) => `${fe.field}: ${fe.message}`).join('; '))
      } else {
        setError(err.friendlyMessage || 'Save failed')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="app-loading compact">
        <div className="spinner" />
        <span>Loading…</span>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/catalog">Catalog</Link>
        <span>/</span>
        <span>{isEdit ? 'Edit product' : 'New product'}</span>
      </div>

      <div className="page-header">
        <h1>{isEdit ? 'Edit product' : 'Create product'}</h1>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      <form className="form card form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          {!isEdit && (
            <label className="field">
              <span>SKU *</span>
              <input value={form.sku} onChange={set('sku')} required maxLength={64} placeholder="TEE-001" />
            </label>
          )}
          <label className="field">
            <span>Name *</span>
            <input value={form.name} onChange={set('name')} required maxLength={255} />
          </label>
          <label className="field">
            <span>Slug</span>
            <input value={form.slug} onChange={set('slug')} placeholder="auto from name if empty" />
          </label>
          <label className="field">
            <span>Brand</span>
            <input value={form.brand} onChange={set('brand')} />
          </label>
          <label className="field">
            <span>Category</span>
            <select value={form.categoryId} onChange={set('categoryId')}>
              <option value="">— None —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={set('status')}>
              <option value="DRAFT">DRAFT</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </label>
          <label className="field">
            <span>Base price *</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.basePrice}
              onChange={set('basePrice')}
              required={!isEdit}
            />
          </label>
          <label className="field">
            <span>Compare-at price</span>
            <input type="number" step="0.01" min="0" value={form.compareAtPrice} onChange={set('compareAtPrice')} />
          </label>
          <label className="field">
            <span>Currency</span>
            <input value={form.currency} onChange={set('currency')} maxLength={3} />
          </label>
          <label className="field">
            <span>Stock quantity</span>
            <input type="number" min="0" value={form.stockQuantity} onChange={set('stockQuantity')} />
          </label>
          <label className="field checkbox-field">
            <input type="checkbox" checked={form.trackInventory} onChange={set('trackInventory')} />
            <span>Track inventory</span>
          </label>
          <label className="field full">
            <span>Image URL</span>
            <input value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://…" />
          </label>
          <label className="field full">
            <span>Tags (comma-separated)</span>
            <input value={form.tags} onChange={set('tags')} placeholder="apparel, tees" />
          </label>
          <label className="field full">
            <span>Short description</span>
            <input value={form.shortDescription} onChange={set('shortDescription')} maxLength={512} />
          </label>
          <label className="field full">
            <span>Description</span>
            <textarea rows={4} value={form.description} onChange={set('description')} />
          </label>
        </div>

        <div className="form-actions">
          <Link to={isEdit ? `/products/${id}` : '/catalog'} className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </form>
    </div>
  )
}
