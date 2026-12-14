import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { productService } from '../services/productService'
import Alert from '../components/Alert'
import './product-detail.css'

function formatPrice(amount, currency = 'USD') {
  if (amount == null) return '—'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`
  }
}

function Stars({ value }) {
  const full = Math.round(value)
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      {'★'.repeat(full)}
      {'☆'.repeat(5 - full)}
    </span>
  )
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stockDelta, setStockDelta] = useState(0)
  const [stockReason, setStockReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [{ data: p }, reviewsRes] = await Promise.all([
        productService.getById(id),
        productService.listReviews(id, { page: 0, size: 10 }).catch(() => ({ data: { content: [] } })),
      ])
      setProduct(p)
      setReviews(reviewsRes.data?.content || [])
    } catch (err) {
      setError(err.friendlyMessage || 'Product not found')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const averageRating = useMemo(() => {
    if (!reviews.length) return null
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0)
    return sum / reviews.length
  }, [reviews])

  const handleAdjustStock = async (e) => {
    e.preventDefault()
    if (!stockDelta) return
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const { data } = await productService.adjustStock(id, Number(stockDelta), stockReason || undefined)
      setProduct(data)
      setMessage(`Stock updated to ${data.stockQuantity}`)
      setStockDelta(0)
      setStockReason('')
    } catch (err) {
      setError(err.friendlyMessage || 'Stock adjust failed')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this product permanently?')) return
    setBusy(true)
    try {
      await productService.remove(id)
      navigate('/catalog')
    } catch (err) {
      setError(err.friendlyMessage || 'Delete failed')
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="pd-loading">
        <div className="spinner" />
        <span>Loading product…</span>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="pd-container">
        <Alert type="error" message={error || 'Not found'} />
        <Link to="/catalog" className="btn btn-ghost">← Back to catalog</Link>
      </div>
    )
  }

  const qty = product.stockQuantity ?? 0
  const stockTone = qty <= 0 ? 'out' : qty < 10 ? 'low' : 'in'
  const stockLabel = qty <= 0 ? 'Out of stock' : qty < 10 ? `Only ${qty} left` : 'In stock'
  const discount =
    product.compareAtPrice != null && product.compareAtPrice > product.basePrice
      ? Math.round(((product.compareAtPrice - product.basePrice) / product.compareAtPrice) * 100)
      : 0

  return (
    <div className="pd-container">
      {/* Breadcrumb */}
      <nav className="pd-breadcrumb">
        <Link to="/catalog">Catalog</Link>
        <span className="sep">/</span>
        <span className="current">{product.name}</span>
      </nav>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={message} onClose={() => setMessage('')} />

      <div className="pd-layout">
        {/* LEFT COLUMN: Sticky Media & Primary Actions */}
        <aside className="pd-sidebar">
          <div className="pd-media-card">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="pd-media-ph">📦</div>
            )}
            {discount > 0 && <span className="pd-discount-flag">−{discount}%</span>}
          </div>
          
          <div className="pd-actions-grid">
            <Link to={`/products/${id}/edit`} className="btn btn-primary">✎ Edit product</Link>
            <button type="button" className="btn btn-ghost danger-hover" onClick={handleDelete} disabled={busy}>
              🗑 Delete
            </button>
          </div>
        </aside>

        {/* RIGHT COLUMN: Info & Details */}
        <main className="pd-main">
          <header className="pd-header">
            <div className="pd-badges">
              <span className={`status-pill status-${(product.status || '').toLowerCase()}`}>
                {product.status}
              </span>
              {product.brand && <span className="pd-brand">{product.brand}</span>}
            </div>
            
            <h1 className="pd-title">{product.name}</h1>
            
            <div className="pd-meta">
              <span className="pd-sku">SKU: <code>{product.sku}</code></span>
              {averageRating != null && (
                <div className="pd-rating">
                  <Stars value={averageRating} />
                  <span>{averageRating.toFixed(1)}</span>
                  <span className="muted">({reviews.length} reviews)</span>
                </div>
              )}
            </div>
          </header>

          <div className="pd-price-block">
            <span className="pd-price">{formatPrice(product.basePrice, product.currency)}</span>
            {product.compareAtPrice != null && (
              <span className="pd-compare">{formatPrice(product.compareAtPrice, product.currency)}</span>
            )}
            <span className={`pd-stock tone-${stockTone}`}>{stockLabel}</span>
          </div>

          {(product.shortDescription || product.description) && (
            <div className="pd-description">
              {product.shortDescription && <p className="lead">{product.shortDescription}</p>}
              {product.description && <p className="muted">{product.description}</p>}
            </div>
          )}

          {product.tags?.length > 0 && (
            <div className="pd-tags">
              {product.tags.map((t) => (
                <span key={t} className="tag">{t}</span>
              ))}
            </div>
          )}

          {/* Variants */}
          {product.variants?.length > 0 && (
            <section className="pd-section">
              <h2>Variants</h2>
              <div className="pd-table-wrap">
                <table className="pd-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Name</th>
                      <th>Options</th>
                      <th>Price</th>
                      <th>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.variants.map((v) => (
                      <tr key={v.id}>
                        <td><code className="pd-code">{v.sku}</code></td>
                        <td className="font-medium">{v.name}</td>
                        <td className="muted">
                          {v.optionValues
                            ? Object.entries(v.optionValues).map(([k, val]) => `${k}: ${val}`).join(', ')
                            : '—'}
                        </td>
                        <td>{formatPrice(v.price, product.currency)}</td>
                        <td>{v.stockQuantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Stock Adjustment */}
          <section className="pd-section pd-stock-panel">
            <div className="pd-panel-header">
              <h2>Adjust inventory</h2>
              <span className="muted">Current: {qty}</span>
            </div>
            <form className="pd-inline-form" onSubmit={handleAdjustStock}>
              <label className="pd-field">
                <span>Change (+/−)</span>
                <input
                  type="number"
                  value={stockDelta}
                  onChange={(e) => setStockDelta(e.target.value)}
                  required
                  className="pd-input"
                />
              </label>
              <label className="pd-field grow">
                <span>Reason</span>
                <input
                  type="text"
                  value={stockReason}
                  onChange={(e) => setStockReason(e.target.value)}
                  placeholder="e.g. New shipment, damage…"
                  className="pd-input"
                />
              </label>
              <button type="submit" className="btn btn-primary" disabled={busy || !stockDelta}>
                {busy ? 'Applying…' : 'Apply'}
              </button>
            </form>
          </section>

          {/* Reviews */}
          <section className="pd-section">
            <h2>Reviews <span className="pd-count">({reviews.length})</span></h2>
            {reviews.length === 0 ? (
              <div className="pd-empty-reviews">
                <p>No reviews yet.</p>
              </div>
            ) : (
              <ul className="pd-reviews-list">
                {reviews.map((r) => (
                  <li key={r.id} className="pd-review-card">
                    <div className="pd-review-top">
                      <Stars value={r.rating || 0} />
                      <span className={`status-pill status-${(r.status || 'active').toLowerCase()}`}>
                        {r.status}
                      </span>
                    </div>
                    {r.title && <h4 className="pd-review-title">{r.title}</h4>}
                    {r.body && <p className="pd-review-body">{r.body}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}