import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'
import { toINR } from '../utils/currency'
import toast from 'react-hot-toast'

function Stars({ rating = 4 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-3.5 h-3.5 ${i <= rating ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const navigate = useNavigate()
  const inWishlist = isInWishlist(product.id)

  const discount = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : null

  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Please login first'); navigate('/login'); return }
    try {
      await addToCart(product.id)
      toast.success('Added to cart!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add')
    }
  }

  const handleWishlist = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Please login first'); navigate('/login'); return }
    await toggleWishlist(product.id)
  }

  return (
    <Link to={`/products/${product.id}`} className="group bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden border border-gray-100 flex flex-col">
      <div className="relative h-48 bg-gray-50 overflow-hidden">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {discount && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-md">
            -{discount}%
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-700 font-semibold text-sm px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
        <button
          onClick={handleWishlist}
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition ${inWishlist ? 'bg-red-500 text-white' : 'bg-white text-gray-400 hover:text-red-500'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill={inWishlist ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      <div className="p-3 flex flex-col flex-1">
        {product.brand && <p className="text-xs text-indigo-500 font-semibold mb-0.5">{product.brand}</p>}
        {!product.brand && product.categories?.name && <p className="text-xs text-indigo-500 font-medium mb-0.5">{product.categories.name}</p>}
        <h3 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2 flex-1">{product.name}</h3>
        <Stars rating={4} />
        <div className="flex items-center gap-2 mt-2 mb-1">
          <span className="text-base font-bold text-gray-900">{toINR(product.price)}</span>
          {product.compare_price && (
            <span className="text-xs text-gray-400 line-through">{toINR(product.compare_price)}</span>
          )}
          {discount && <span className="text-xs text-green-600 font-semibold">{discount}% off</span>}
        </div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-green-600 font-medium">🚚 Free Delivery</span>
          <span className="text-xs text-blue-600 font-medium">↩ 7 Days Return</span>
        </div>
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className="w-full bg-yellow-400 text-gray-900 py-2 rounded-lg hover:bg-yellow-500 active:bg-yellow-600 transition disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-bold"
        >
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </Link>
  )
}
