import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { productService, categoryService } from '../services/productService'
import Alert from '../components/Alert'
import './catalog.css'

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ARCHIVED', label: 'Archived' },
]

function formatPrice(amount, currency = 'USD') {
  if (amount == null) return '—'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`
  }
}

function stockInfo(q) {
  if (q <= 0) return { tone: 'out', label: 'Out of stock' }
  if (q < 10) return { tone: 'low', label: `Only ${q} left` }
  return { tone: 'in', label: 'In stock' }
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
  const [wishlist, setWishlist] = useState(() => new Set())

  useEffect(() => {
    categoryService.list()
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

  useEffect(() => { load() }, [load])

  const onSearch = (e) => { e.preventDefault(); setPage(0); load() }

  const toggleWishlist = (id, e) => {
    e.preventDefault(); e.stopPropagation()
    setWishlist((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const activeCount = [q, status, categoryId].filter(Boolean).length

  const resultsLabel = useMemo(() => {
    if (loading) return 'Loading products…'
    if (pageMeta.totalElements === 0) return 'No products found'
    return `${pageMeta.totalElements.toLocaleString()} product${pageMeta.totalElements === 1 ? '' : 's'}`
  }, [loading, pageMeta.totalElements])

  return (
    <div className="catalog">
      {/* HERO */}
      <section className="catalog-hero">
        <div className="catalog-hero-inner">
          <p className="eyebrow">Catalog</p>
          <h1>Everything in your store, beautifully organized.</h1>
          <p className="lede">
            Browse, filter and manage inventory across every category — all in one place.
          </p>
          <div className="hero-actions">
            <Link to="/products/new" className="btn btn-primary">＋ New product</Link>
            <a href="#grid" className="btn btn-ghost">Jump to catalog →</a>
          </div>
        </div>
        <div className="catalog-hero-art" aria-hidden="true">
          <div className="art-blob art-blob-1" />
          <div className="art-blob art-blob-2" />
          <div className="art-card">
            <div className="art-card-row"><span className="art-dot" /><span className="art-line" /></div>
            <div className="art-card-row"><span className="art-dot" /><span className="art-line short" /></div>
            <div className="art-card-img" />
          </div>
        </div>
      </section>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* STICKY TOOLBAR */}
      <div className="toolbar">
        <form className="toolbar-row" onSubmit={onSearch} role="search">
          <div className="search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M21 21l-4.3-4.3M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              placeholder="Search products, SKU, description…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button type="button" className="clear-x" onClick={() => setQ('')} aria-label="Clear search">×</button>
            )}
          </div>

          <div className="select-wrap">
            <select
              aria-label="Category"
              value={categoryId}
              onChange={(e) => { setCategoryId(e.target.value); setPage(0) }}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-search">Search</button>
        </form>

        <div className="toolbar-row toolbar-secondary">
          <div className="segmented" role="tablist" aria-label="Status">
            {STATUS_TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={status === t.value}
                className={status === t.value ? 'seg is-active' : 'seg'}
                onClick={() => { setStatus(t.value); setPage(0) }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <span className="results-count">
            {resultsLabel}
            {activeCount > 0 && <span className="dot">·</span>}
            {activeCount > 0 && (
              <button
                type="button"
                className="linkish"
                onClick={() => { setQ(''); setStatus(''); setCategoryId(''); setPage(0) }}
              >
                Reset filters
              </button>
            )}
          </span>
        </div>
      </div>

      {/* GRID */}
      <div id="grid" className="catalog-grid-wrap">
        {loading ? (
          <div className="grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="sk-card">
                <div className="sk-img" />
                <div className="sk-line" />
                <div className="sk-line short" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty">
            <div className="empty-orb" aria-hidden="true">🛍️</div>
            <h3>Nothing here yet</h3>
            <p>Adjust your filters, or add the first product to your catalog.</p>
            <Link to="/products/new" className="btn btn-primary">Create a product</Link>
          </div>
        ) : (
          <>
            <div className="grid">
              {products.map((p) => {
                const stock = stockInfo(p.stockQuantity ?? 0)
                const discount =
                  p.compareAtPrice != null && p.compareAtPrice > p.basePrice
                    ? Math.round(((p.compareAtPrice - p.basePrice) / p.compareAtPrice) * 100)
                    : 0
                const liked = wishlist.has(p.id)

                return (
                  <Link key={p.id} to={`/products/${p.id}`} className="pcard">
                    <div className="pcard-media">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} loading="lazy" />
                      ) : (
                        <div className="pcard-ph">📦</div>
                      )}

                      <div className="pcard-badges">
                        <span className={`pill status-${(p.status || '').toLowerCase()}`}>{p.status}</span>
                        {discount > 0 && <span className="pill discount">−{discount}%</span>}
                      </div>

                      <button
                        type="button"
                        className={`heart ${liked ? 'on' : ''}`}
                        onClick={(e) => toggleWishlist(p.id, e)}
                        aria-pressed={liked}
                        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                          <path
                            d="M12 21s-7.5-4.6-9.5-9.2C1.1 8.3 3.2 5 6.5 5c1.9 0 3.4 1.1 4.2 2.3l1.3 1.7 1.3-1.7C14.1 6.1 15.6 5 17.5 5c3.3 0 5.4 3.3 4 6.8C19.5 16.4 12 21 12 21Z"
                            fill={liked ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>

                    <div className="pcard-body">
                      <div className="pcard-top">
                        <span className="pcard-sku">{p.sku}</span>
                        {p.averageRating != null && (
                          <span className="pcard-rating">
                            <Stars value={p.averageRating} />
                            {p.ratingCount != null && <em>({p.ratingCount})</em>}
                          </span>
                        )}
                      </div>

                      <h3 className="pcard-title">{p.name}</h3>

                      <div className="pcard-bottom">
                        <div className="pcard-price">
                          <strong>{formatPrice(p.basePrice, p.currency)}</strong>
                          {discount > 0 && (
                            <s>{formatPrice(p.compareAtPrice, p.currency)}</s>
                          )}
                        </div>
                        <span className={`stock stock-${stock.tone}`}>{stock.label}</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>

            {pageMeta.totalPages > 1 && (
              <nav className="pager" aria-label="Pagination">
                <button
                  className="btn btn-ghost"
                  disabled={page <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >← Prev</button>

                <div className="pager-dots">
                  {Array.from({ length: pageMeta.totalPages }).slice(0, 7).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`pager-dot ${i === page ? 'on' : ''}`}
                      onClick={() => setPage(i)}
                      aria-label={`Go to page ${i + 1}`}
                      aria-current={i === page ? 'page' : undefined}
                    />
                  ))}
                </div>

                <button
                  className="btn btn-ghost"
                  disabled={page >= pageMeta.totalPages - 1}
                  onClick={() => setPage((p) => p + 1)}
                >Next →</button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  )
}