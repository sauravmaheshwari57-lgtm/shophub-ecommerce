import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])
  const [cartCount, setCartCount] = useState(0)
  const [cartTotal, setCartTotal] = useState(0)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchCart()
    } else {
      setCart([])
      setCartCount(0)
      setCartTotal(0)
    }
  }, [user])

  const fetchCart = async () => {
    try {
      const { data } = await api.get('/cart')
      const items = data.items || []
      setCart(items)
      setCartCount(items.reduce((sum, item) => sum + item.quantity, 0))
      setCartTotal(Number(data.total) || 0)
    } catch {
      setCart([])
    }
  }

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await api.post('/cart', { product_id: productId, quantity })
    await fetchCart()
    return data
  }

  const updateQuantity = async (itemId, quantity) => {
    await api.put(`/cart/${itemId}`, { quantity })
    await fetchCart()
  }

  const removeFromCart = async (itemId) => {
    await api.delete(`/cart/${itemId}`)
    await fetchCart()
  }

  const clearCart = async () => {
    await api.delete('/cart/clear')
    setCart([])
    setCartCount(0)
    setCartTotal(0)
  }

  return (
    <CartContext.Provider value={{ cart, cartCount, cartTotal, addToCart, updateQuantity, removeFromCart, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
