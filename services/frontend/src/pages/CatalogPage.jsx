import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productService, categoryService } from '../services/productService'
import Alert from '../components/Alert'

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ARCHIVED', label: 'Archived' },
]

function formatPrice(amount, currency = 'USD') {
  if (amount == null) return '—'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`
  }
}

export default function CatalogPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [pageMeta, setPageMeta] = useState({ page: 0, totalPages: 0, totalElements: 0 })
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    categoryService
      .list()
      .then((res) => setCategories(res.data || []))
      .catch(() => {})
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await productService.search({
        q: q || undefined,
        status: status || undefined,
        categoryId: categoryId || undefined,
        page,
        size: 12,
        sort: 'createdAt,desc',
      })
      setProducts(data.content || [])
      setPageMeta({
        page: data.page ?? 0,
        totalPages: data.totalPages ?? 0,
        totalElements: data.totalElements ?? 0,
      })
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to load products')
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [q, status, categoryId, page])

  useEffect(() => {
    load()
  }, [load])

  const onSearch = (e) => {
    e.preventDefault()
    setPage(0)
    load()
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Product catalog</h1>
          <p className="muted">Browse, search and manage catalog items</p>
        </div>
        <Link to="/products/new" className="btn btn-primary">
          Create product
        </Link>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      <form className="filters" onSubmit={onSearch}>
        <input
          className="filter-search"
          type="search"
          placeholder="Search name, SKU, description…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0) }}>
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(0) }}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-secondary">
          Search
        </button>
      </form>

      {loading ? (
        <div className="app-loading compact">
          <div className="spinner" />
          <span>Loading products…</span>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state card">
          <p>No products found.</p>
          <Link to="/products/new" className="btn btn-primary">
            Add the first product
          </Link>
        </div>
      ) : (
        <>
          <p className="muted result-count">{pageMeta.totalElements} product(s)</p>
          <div className="product-grid">
            {products.map((p) => (
              <Link key={p.id} to={`/products/${p.id}`} className="product-card card">
                <div className="product-card-image">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} />
                  ) : (
                    <div className="product-placeholder">📦</div>
                  )}
                  <span className={`badge status-${(p.status || '').toLowerCase()}`}>{p.status}</span>
                </div>
                <div className="product-card-body">
                  <h3>{p.name}</h3>
                  <p className="sku">{p.sku}</p>
                  <div className="product-card-meta">
                    <strong>{formatPrice(p.basePrice, p.currency)}</strong>
                    <span className="muted">Stock: {p.stockQuantity ?? 0}</span>
                  </div>
                  {p.brand && <p className="muted brand-line">{p.brand}</p>}
                </div>
              </Link>
            ))}
          </div>

          {pageMeta.totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary btn-sm"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </button>
              <span className="muted">
                Page {pageMeta.page + 1} of {pageMeta.totalPages}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                disabled={page >= pageMeta.totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
