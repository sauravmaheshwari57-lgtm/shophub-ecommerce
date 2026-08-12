import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [wishlistIds, setWishlistIds] = useState(new Set())

  useEffect(() => {
    if (!user) { setWishlistIds(new Set()); return }
    api.get('/wishlist')
      .then(({ data }) => setWishlistIds(new Set(data.map(w => w.product_id))))
      .catch(() => {})
  }, [user])

  const toggleWishlist = async (productId) => {
    if (wishlistIds.has(productId)) {
      await api.delete(`/wishlist/${productId}`)
      setWishlistIds(prev => { const s = new Set(prev); s.delete(productId); return s })
      toast('Removed from wishlist', { icon: '💔' })
    } else {
      await api.post('/wishlist', { product_id: productId })
      setWishlistIds(prev => new Set([...prev, productId]))
      toast.success('Added to wishlist!')
    }
  }

  const isInWishlist = (productId) => wishlistIds.has(productId)

  return (
    <WishlistContext.Provider value={{ wishlistIds, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => useContext(WishlistContext)