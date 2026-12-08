import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { productService } from '../services/productService'
import Alert from '../components/Alert'

function formatPrice(amount, currency = 'USD') {
  if (amount == null) return '—'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`
  }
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
  }, [id])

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
      <div className="app-loading compact">
        <div className="spinner" />
        <span>Loading product…</span>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="page">
        <Alert type="error" message={error || 'Not found'} />
        <Link to="/catalog" className="btn btn-secondary">
          Back to catalog
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/catalog">Catalog</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={message} onClose={() => setMessage('')} />

      <div className="detail-layout">
        <div className="detail-media card">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <div className="product-placeholder large">📦</div>
          )}
        </div>

        <div className="detail-info">
          <div className="page-header tight">
            <div>
              <span className={`badge status-${(product.status || '').toLowerCase()}`}>{product.status}</span>
              <h1>{product.name}</h1>
              <p className="muted">
                SKU <code>{product.sku}</code>
                {product.brand ? ` · ${product.brand}` : ''}
              </p>
            </div>
            <div className="actions">
              <Link to={`/products/${id}/edit`} className="btn btn-secondary">
                Edit
              </Link>
              <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={busy}>
                Delete
              </button>
            </div>
          </div>

          <div className="price-row">
            <span className="price">{formatPrice(product.basePrice, product.currency)}</span>
            {product.compareAtPrice != null && (
              <span className="compare-price">{formatPrice(product.compareAtPrice, product.currency)}</span>
            )}
          </div>

          <p className="stock-line">
            Stock: <strong>{product.stockQuantity ?? 0}</strong>
            {product.trackInventory ? '' : ' (not tracked)'}
          </p>

          {product.shortDescription && <p>{product.shortDescription}</p>}
          {product.description && <p className="muted">{product.description}</p>}

          {product.tags?.length > 0 && (
            <div className="tag-list">
              {product.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
          )}

          {product.variants?.length > 0 && (
            <section className="section">
              <h2>Variants</h2>
              <div className="table-wrap">
                <table className="data-table">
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
                        <td>
                          <code>{v.sku}</code>
                        </td>
                        <td>{v.name}</td>
                        <td>
                          {v.optionValues
                            ? Object.entries(v.optionValues)
                                .map(([k, val]) => `${k}: ${val}`)
                                .join(', ')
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

          <section className="section card stock-panel">
            <h2>Adjust stock</h2>
            <form className="form inline-form" onSubmit={handleAdjustStock}>
              <label className="field">
                <span>Delta (+/−)</span>
                <input
                  type="number"
                  value={stockDelta}
                  onChange={(e) => setStockDelta(e.target.value)}
                  required
                />
              </label>
              <label className="field grow">
                <span>Reason</span>
                <input
                  type="text"
                  value={stockReason}
                  onChange={(e) => setStockReason(e.target.value)}
                  placeholder="Optional note"
                />
              </label>
              <button type="submit" className="btn btn-primary" disabled={busy || !stockDelta}>
                Apply
              </button>
            </form>
          </section>

          <section className="section">
            <h2>Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="muted">No reviews yet.</p>
            ) : (
              <ul className="review-list">
                {reviews.map((r) => (
                  <li key={r.id} className="card review-item">
                    <div className="review-head">
                      <strong>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</strong>
                      <span className="badge">{r.status}</span>
                    </div>
                    {r.title && <h4>{r.title}</h4>}
                    {r.body && <p className="muted">{r.body}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
