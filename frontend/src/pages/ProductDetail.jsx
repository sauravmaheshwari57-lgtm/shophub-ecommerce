import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'
import Spinner from '../components/Spinner'
import ProductCard from '../components/ProductCard'
import { toINR } from '../utils/currency'
import toast from 'react-hot-toast'

function Stars({ rating = 0, size = 'sm' }) {
  const s = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4'
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`${s} ${i <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [activeImg, setActiveImg] = useState(0)
  const [qty, setQty] = useState(1)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [tab, setTab] = useState('description')
  const [recs, setRecs] = useState([])
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const navigate = useNavigate()

  const loadProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`)
      setProduct(data)
    } catch {
      setNotFound(true)
    }
  }

  useEffect(() => {
    loadProduct().finally(() => setLoading(false))
    api.get(`/products/${id}/recommendations`).then(({ data }) => setRecs(data || [])).catch(() => {})
  }, [id])

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return }
    try {
      await addToCart(product.id, qty)
      toast.success('Added to cart!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add')
    }
  }

  const handleBuyNow = async () => {
    if (!user) { navigate('/login'); return }
    try {
      await addToCart(product.id, qty)
      navigate('/checkout')
    } catch (err) {
      toast.error('Failed')
    }
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    setSubmitting(true)
    try {
      await api.post(`/products/${id}/reviews`, { rating: reviewRating, comment: reviewComment })
      toast.success('Review submitted!')
      setReviewComment('')
      await loadProduct()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="py-20"><Spinner /></div>

  if (notFound) return (
    <div className="text-center py-24">
      <p className="text-6xl mb-4">😕</p>
      <h2 className="text-2xl font-bold text-gray-700 mb-2">Product Not Found</h2>
      <p className="text-gray-400 mb-6">This product may have been removed.</p>
      <Link to="/products" className="bg-yellow-400 text-gray-900 font-bold px-8 py-3 rounded-full hover:bg-yellow-500 transition">
        Back to Products
      </Link>
    </div>
  )

  if (!product) return null

  const discount = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : null

  const images = product.images?.length ? product.images : ['']
  const avgRating = parseFloat(product.avg_rating) || 0
  const reviewCount = product.reviews?.length || 0
  const inWishlist = isInWishlist(product.id)

  const specs = [
    { label: 'Category', value: product.categories?.name },
    { label: 'SKU', value: product.sku },
    { label: 'Stock', value: product.stock > 0 ? `${product.stock} units available` : 'Out of Stock' },
    { label: 'Delivery', value: 'Free delivery on orders above ₹500' },
    { label: 'Return Policy', value: '7 Days Easy Return' },
    { label: 'Warranty', value: '1 year manufacturer warranty' },
  ].filter(s => s.value)

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-yellow-600">Home</Link>
          <span>›</span>
          <Link to="/products" className="hover:text-yellow-600">Products</Link>
          {product.categories?.name && <>
            <span>›</span>
            <Link to={`/products?category=${product.categories.slug || ''}`} className="hover:text-yellow-600">{product.categories.name}</Link>
          </>}
          <span>›</span>
          <span className="text-gray-700 line-clamp-1">{product.name}</span>
        </nav>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Images */}
            <div>
              {/* Main Image */}
              <div className="bg-gray-50 rounded-2xl overflow-hidden aspect-square mb-4 border border-gray-100">
                {images[activeImg] ? (
                  <img src={images[activeImg]} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-200">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>
              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition ${activeImg === i ? 'border-yellow-400' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <img src={img} alt={`View ${i+1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              {product.categories?.name && (
                <p className="text-xs text-yellow-600 font-semibold uppercase tracking-wide mb-2">{product.categories.name}</p>
              )}
              <h1 className="text-2xl font-bold text-gray-900 mb-3 leading-snug">{product.name}</h1>

              {/* Rating */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                <Stars rating={avgRating} size="lg" />
                <span className="text-yellow-500 font-bold">{avgRating.toFixed(1)}</span>
                <span className="text-gray-400 text-sm">({reviewCount} reviews)</span>
              </div>

              {/* Price */}
              <div className="mb-5">
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-extrabold text-gray-900">{toINR(product.price)}</span>
                  {product.compare_price && (
                    <span className="text-xl text-gray-400 line-through">{toINR(product.compare_price)}</span>
                  )}
                </div>
                {discount && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="bg-red-500 text-white text-sm font-bold px-2.5 py-0.5 rounded-full">{discount}% OFF</span>
                    <span className="text-green-600 text-sm font-semibold">You save {toINR(product.compare_price - product.price)}</span>
                  </div>
                )}
                <div className="flex items-center gap-4 mt-2">
                  <p className="text-green-600 text-sm font-semibold">🚚 Free Delivery above ₹500</p>
                  <p className="text-blue-600 text-sm font-semibold">↩ 7 Days Return</p>
                </div>
              </div>

              {/* Stock */}
              <div className="mb-5">
                {product.stock > 5 ? (
                  <span className="text-green-600 font-semibold text-sm">✓ In Stock ({product.stock} units)</span>
                ) : product.stock > 0 ? (
                  <span className="text-orange-500 font-semibold text-sm">⚠ Only {product.stock} left!</span>
                ) : (
                  <span className="text-red-500 font-semibold text-sm">✗ Out of Stock</span>
                )}
              </div>

              {/* Quantity + Buttons */}
              {product.stock > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-600">Quantity:</span>
                    <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                      <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition text-xl font-bold">−</button>
                      <span className="w-12 text-center font-bold text-lg">{qty}</span>
                      <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition text-xl font-bold">+</button>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={handleAddToCart} className="flex-1 bg-yellow-400 text-gray-900 py-3 rounded-xl hover:bg-yellow-500 transition font-bold text-base">
                      Add to Cart
                    </button>
                    <button onClick={handleBuyNow} className="flex-1 bg-gray-900 text-white py-3 rounded-xl hover:bg-gray-800 transition font-bold text-base">
                      Buy Now
                    </button>
                  </div>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className={`w-full py-2.5 rounded-xl border-2 font-semibold text-sm transition flex items-center justify-center gap-2 ${inWishlist ? 'border-red-400 text-red-500 bg-red-50' : 'border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-500'}`}
                  >
                    {inWishlist ? '❤️ Saved to Wishlist' : '🤍 Add to Wishlist'}
                  </button>
                </div>
              )}

              {/* Quick Specs */}
              <div className="mt-6 bg-gray-50 rounded-xl p-4 space-y-2">
                {specs.slice(0,4).map(s => (
                  <div key={s.label} className="flex justify-between text-sm">
                    <span className="text-gray-500">{s.label}</span>
                    <span className="font-medium text-gray-800">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6">
          <div className="flex border-b border-gray-100">
            {['description', 'specifications', 'reviews'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-6 py-4 text-sm font-semibold capitalize transition border-b-2 -mb-px ${tab === t ? 'border-yellow-400 text-yellow-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                {t} {t === 'reviews' && `(${reviewCount})`}
              </button>
            ))}
          </div>

          <div className="p-6">
            {tab === 'description' && (
              <p className="text-gray-600 leading-relaxed text-base">{product.description || 'No description available.'}</p>
            )}

            {tab === 'specifications' && (
              <div className="space-y-3">
                {specs.map(s => (
                  <div key={s.label} className="flex gap-4 py-3 border-b border-gray-50 last:border-0">
                    <span className="w-40 text-gray-500 text-sm shrink-0">{s.label}</span>
                    <span className="text-gray-800 text-sm font-medium">{s.value}</span>
                  </div>
                ))}
              </div>
            )}

            {tab === 'reviews' && (
              <div>
                {/* Rating Summary */}
                <div className="flex items-center gap-6 mb-6 p-5 bg-gray-50 rounded-xl">
                  <div className="text-center">
                    <p className="text-5xl font-extrabold text-gray-900">{avgRating.toFixed(1)}</p>
                    <Stars rating={avgRating} size="lg" />
                    <p className="text-sm text-gray-500 mt-1">{reviewCount} reviews</p>
                  </div>
                </div>

                {/* Write Review */}
                {user ? (
                  <form onSubmit={handleReview} className="bg-yellow-50 border border-yellow-200 rounded-xl p-5 mb-6">
                    <h3 className="font-bold text-gray-800 mb-3">Write a Review</h3>
                    <div className="flex gap-1 mb-3">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} type="button" onClick={() => setReviewRating(s)} className={`text-3xl transition ${s <= reviewRating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
                      ))}
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={e => setReviewComment(e.target.value)}
                      placeholder="Share your experience..."
                      rows={3}
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 mb-3 resize-none"
                    />
                    <button type="submit" disabled={submitting} className="bg-yellow-400 text-gray-900 px-6 py-2.5 rounded-xl font-bold hover:bg-yellow-500 transition disabled:opacity-50">
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                ) : (
                  <p className="text-gray-500 text-sm mb-4">
                    <Link to="/login" className="text-yellow-600 hover:underline font-semibold">Login</Link> to write a review.
                  </p>
                )}

                {/* Reviews List */}
                {reviewCount === 0 ? (
                  <p className="text-center text-gray-400 py-8">No reviews yet. Be the first to review!</p>
                ) : (
                  <div className="space-y-4">
                    {product.reviews?.map(r => (
                      <div key={r.id} className="border border-gray-100 rounded-xl p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-yellow-400 text-gray-900 rounded-full flex items-center justify-center font-bold text-sm">
                              {(r.profiles?.full_name || 'A')[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800 text-sm">{r.profiles?.full_name || 'Anonymous'}</p>
                              <Stars rating={r.rating} />
                            </div>
                          </div>
                          <p className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</p>
                        </div>
                        {r.comment && <p className="text-gray-600 text-sm mt-2 pl-12">{r.comment}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        {recs.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">You may also like</h2>
              <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">Based on this product</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {recs.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
