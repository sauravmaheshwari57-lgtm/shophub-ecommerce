import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../services/api'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'

const PRICE_RANGES = [
  { label: 'Under ₹500', min: '', max: 6 },
  { label: '₹500 to ₹1,000', min: 6, max: 12 },
  { label: '₹1,000 to ₹2,500', min: 12, max: 30 },
  { label: '₹2,500 to ₹10,000', min: 30, max: 120 },
  { label: 'Over ₹10,000', min: 120, max: '' },
]

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const page = Number(searchParams.get('page')) || 1
  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || 'created_at'
  const min_price = searchParams.get('min_price') || ''
  const max_price = searchParams.get('max_price') || ''

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data || []))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams({ page, limit: 16, sort })
    if (category) params.set('category', category)
    if (search) params.set('search', search)
    if (min_price) params.set('min_price', min_price)
    if (max_price) params.set('max_price', max_price)
    api.get(`/products?${params}`)
      .then(({ data }) => {
        setProducts(data.products || [])
        setTotal(data.total || 0)
        setPages(data.pages || 1)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [page, category, search, sort, min_price, max_price])

  const setParam = (key, value) => {
    const p = new URLSearchParams(searchParams)
    if (value !== '' && value !== null && value !== undefined) p.set(key, value)
    else p.delete(key)
    p.delete('page')
    setSearchParams(p)
  }

  const setPage = (p) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', p)
    setSearchParams(params)
    window.scrollTo(0, 0)
  }

  const setPriceRange = (min, max) => {
    const p = new URLSearchParams(searchParams)
    if (min !== '') p.set('min_price', min); else p.delete('min_price')
    if (max !== '') p.set('max_price', max); else p.delete('max_price')
    p.delete('page')
    setSearchParams(p)
  }

  const clearAll = () => { setSearchParams({}); setSearchInput('') }

  const selectedCat = categories.find(c => c.id === category || c.slug === category)
  const hasFilters = category || search || min_price || max_price

  const Sidebar = () => (
    <aside className="w-64 flex-shrink-0">
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden sticky top-20">

        {/* Categories */}
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide">Categories</h3>
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => setParam('category', '')}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${!category ? 'bg-yellow-400 text-gray-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                All Products
              </button>
            </li>
            {categories.map(c => (
              <li key={c.id}>
                <button
                  onClick={() => setParam('category', c.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${(category === c.id || category === c.slug) ? 'bg-yellow-400 text-gray-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Price Range */}
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide">Price</h3>
          <ul className="space-y-1">
            {PRICE_RANGES.map(r => {
              const active = min_price == r.min && max_price == r.max
              return (
                <li key={r.label}>
                  <button
                    onClick={() => setPriceRange(r.min, r.max)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${active ? 'bg-yellow-400 text-gray-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                  >
                    {r.label}
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="flex gap-2 mt-3">
            <input
              type="number"
              placeholder="₹ Min"
              value={min_price}
              onChange={e => setParam('min_price', e.target.value)}
              className="w-1/2 border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <input
              type="number"
              placeholder="₹ Max"
              value={max_price}
              onChange={e => setParam('max_price', e.target.value)}
              className="w-1/2 border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        {/* Sort */}
        <div className="p-4">
          <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide">Sort By</h3>
          <ul className="space-y-1">
            {[
              { value: 'created_at', label: 'Newest First' },
              { value: 'price_asc', label: 'Price: Low to High' },
              { value: 'price_desc', label: 'Price: High to Low' },
            ].map(s => (
              <li key={s.value}>
                <button
                  onClick={() => setParam('sort', s.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${sort === s.value ? 'bg-yellow-400 text-gray-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {hasFilters && (
          <div className="px-4 pb-4">
            <button onClick={clearAll} className="w-full text-center text-xs text-red-500 hover:text-red-700 font-semibold py-2 border border-red-200 rounded-lg hover:bg-red-50 transition">
              ✕ Clear All Filters
            </button>
          </div>
        )}
      </div>
    </aside>
  )

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-800">
              {selectedCat ? selectedCat.name : search ? `Results for "${search}"` : 'All Products'}
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">{total.toLocaleString()} results</p>
          </div>

          {/* Search bar top */}
          <form onSubmit={e => { e.preventDefault(); setParam('search', searchInput) }} className="hidden md:flex items-center gap-2">
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search products..."
              className="border border-gray-300 rounded-xl px-4 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <button type="submit" className="bg-yellow-400 text-gray-900 px-4 py-2 rounded-xl font-bold text-sm hover:bg-yellow-500 transition">
              Search
            </button>
          </form>
        </div>

        {/* Active Filters Pills */}
        {hasFilters && (
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedCat && (
              <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1">
                {selectedCat.name}
                <button onClick={() => setParam('category', '')} className="ml-1 hover:text-red-600">✕</button>
              </span>
            )}
            {search && (
              <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1">
                "{search}"
                <button onClick={() => { setParam('search', ''); setSearchInput('') }} className="ml-1 hover:text-red-600">✕</button>
              </span>
            )}
            {(min_price || max_price) && (
              <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1">
                ₹{min_price ? Math.round(min_price * 83) : '0'} – ₹{max_price ? Math.round(max_price * 83) : '∞'}
                <button onClick={() => setPriceRange('', '')} className="ml-1 hover:text-red-600">✕</button>
              </span>
            )}
          </div>
        )}

        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <div className="hidden md:block">
            <Sidebar />
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="py-20"><Spinner /></div>
            ) : products.length === 0 ? (
              <div className="text-center py-24 text-gray-400 bg-white rounded-2xl border border-gray-100">
                <p className="text-6xl mb-4">🔍</p>
                <p className="text-lg font-semibold">No products found</p>
                <p className="text-sm mt-2 mb-6">Try different filters or search terms</p>
                <button onClick={clearAll} className="bg-yellow-400 text-gray-900 font-bold px-6 py-2.5 rounded-xl hover:bg-yellow-500 transition">
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {products.map(p => <ProductCard key={p.id} product={p} />)}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-10">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                      className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-100 disabled:opacity-40 transition"
                    >
                      ← Prev
                    </button>
                    {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                      const p = pages <= 7 ? i + 1 : page <= 4 ? i + 1 : page + i - 3
                      if (p < 1 || p > pages) return null
                      return (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`w-10 h-10 rounded-xl text-sm font-medium transition ${p === page ? 'bg-yellow-400 text-gray-900 font-bold' : 'border border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                        >
                          {p}
                        </button>
                      )
                    })}
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={page === pages}
                      className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-100 disabled:opacity-40 transition"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
