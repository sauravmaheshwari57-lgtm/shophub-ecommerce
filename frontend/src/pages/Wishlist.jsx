import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useWishlist } from '../context/WishlistContext'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'
import Spinner from '../components/Spinner'

export default function Wishlist() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const { toggleWishlist } = useWishlist()
  const { addToCart } = useCart()

  useEffect(() => {
    api.get('/wishlist')
      .then(({ data }) => setItems(data))
      .finally(() => setLoading(false))
  }, [])

  const handleRemove = async (productId) => {
    await toggleWishlist(productId)
    setItems(prev => prev.filter(i => i.product_id !== productId))
  }

  const handleMoveToCart = async (productId) => {
    try {
      await addToCart(productId)
      await handleRemove(productId)
      toast.success('Moved to cart!')
    } catch (err) {
      toast.error('Failed to move to cart')
    }
  }

  if (loading) return <div className="py-20"><Spinner /></div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Wishlist ({items.length})</h1>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
          <p className="text-5xl mb-4">💔</p>
          <p className="text-xl font-semibold text-gray-700 mb-2">Your wishlist is empty</p>
          <p className="text-gray-500 mb-6">Save items you love to buy them later</p>
          <Link to="/products" className="bg-yellow-400 text-gray-900 font-bold px-8 py-3 rounded-full hover:bg-yellow-500 transition">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(item => {
            const p = item.products
            const discount = p.compare_price ? Math.round(((p.compare_price - p.price) / p.compare_price) * 100) : null
            return (
              <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex gap-4 items-center">
                <Link to={`/products/${p.id}`} className="shrink-0">
                  <img src={p.images?.[0] || 'https://via.placeholder.com/80'} alt={p.name} className="w-20 h-20 object-cover rounded-lg" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${p.id}`} className="font-semibold text-gray-800 hover:text-indigo-600 line-clamp-2">{p.name}</Link>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-bold text-gray-900">${p.price}</span>
                    {p.compare_price && <span className="text-sm text-gray-400 line-through">${p.compare_price}</span>}
                    {discount && <span className="text-xs text-green-600 font-semibold">{discount}% off</span>}
                  </div>
                  {p.stock === 0 && <p className="text-xs text-red-500 mt-1">Out of Stock</p>}
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() => handleMoveToCart(p.id)}
                    disabled={p.stock === 0}
                    className="bg-yellow-400 text-gray-900 text-sm font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition disabled:opacity-50"
                  >
                    Move to Cart
                  </button>
                  <button
                    onClick={() => handleRemove(item.product_id)}
                    className="text-sm text-red-500 hover:text-red-700 transition font-medium"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}