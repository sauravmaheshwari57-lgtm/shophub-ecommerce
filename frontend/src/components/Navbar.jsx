import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    toast.success('Logged out')
    navigate('/')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`)
      setSearch('')
    }
  }

  return (
    <nav className="bg-gray-900 text-white sticky top-0 z-50 shadow-lg">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="text-2xl font-extrabold text-yellow-400 tracking-tight shrink-0">
          ShopHub
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex flex-1 max-w-2xl">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, brands and more..."
            className="flex-1 px-4 py-2 text-gray-900 text-sm rounded-l-lg focus:outline-none"
          />
          <button type="submit" className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-4 py-2 rounded-r-lg font-bold transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </form>

        {/* Right Icons */}
        <div className="flex items-center gap-5 shrink-0">
          {/* Wishlist */}
          {user && (
            <Link to="/wishlist" className="flex flex-col items-center hover:text-yellow-400 transition text-xs">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              Wishlist
            </Link>
          )}

          {/* Cart */}
          <Link to="/cart" className="flex flex-col items-center hover:text-yellow-400 transition text-xs relative">
            <div className="relative">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.5 6M7 13l-1.5-6M17 13l1.5 6M10 19a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-yellow-400 text-gray-900 text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </div>
            Cart
          </Link>

          {/* Account */}
          {user ? (
            <div className="relative">
              <button onClick={() => setMenuOpen(!menuOpen)} className="flex flex-col items-center hover:text-yellow-400 transition text-xs">
                <div className="w-6 h-6 bg-yellow-400 text-gray-900 rounded-full flex items-center justify-center font-bold text-xs mb-0.5">
                  {(user.full_name || user.email || 'U')[0].toUpperCase()}
                </div>
                Account
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl py-1 text-gray-700 text-sm z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="font-semibold text-gray-900 truncate">{user.full_name || user.email}</p>
                    <p className="text-xs text-gray-400">{user.role}</p>
                  </div>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-gray-50">Profile</Link>
                  <Link to="/orders" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-gray-50">My Orders</Link>
                  <Link to="/wishlist" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-gray-50">Wishlist</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-2 hover:bg-gray-50 text-indigo-600 font-medium">Admin Panel</Link>}
                  <hr className="my-1" />
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-50 text-red-500">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center text-xs">
              <Link to="/login" className="hover:text-yellow-400 transition font-semibold">Login / Register</Link>
            </div>
          )}
        </div>
      </div>

      {/* Categories Bar */}
      <div className="bg-gray-800 border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-6 text-sm overflow-x-auto">
            <Link to="/products" className="hover:text-yellow-400 transition whitespace-nowrap">All</Link>
            <Link to="/products?category=mobiles" className="hover:text-yellow-400 transition whitespace-nowrap">Mobiles</Link>
            <Link to="/products?category=laptops" className="hover:text-yellow-400 transition whitespace-nowrap">Laptops</Link>
            <Link to="/products?category=electronics" className="hover:text-yellow-400 transition whitespace-nowrap">Electronics</Link>
            <Link to="/products?category=mens-clothing" className="hover:text-yellow-400 transition whitespace-nowrap">Men's</Link>
            <Link to="/products?category=womens-clothing" className="hover:text-yellow-400 transition whitespace-nowrap">Women's</Link>
            <Link to="/products?category=mens-shoes" className="hover:text-yellow-400 transition whitespace-nowrap">Men's Shoes</Link>
            <Link to="/products?category=womens-shoes" className="hover:text-yellow-400 transition whitespace-nowrap">Women's Shoes</Link>
            <Link to="/products?category=bags" className="hover:text-yellow-400 transition whitespace-nowrap">Bags</Link>
            <Link to="/products?category=accessories" className="hover:text-yellow-400 transition whitespace-nowrap">Accessories</Link>
            <Link to="/products?category=beauty" className="hover:text-yellow-400 transition whitespace-nowrap">Beauty</Link>
            <Link to="/products?category=appliances" className="hover:text-yellow-400 transition whitespace-nowrap">Appliances</Link>
            <Link to="/products?category=toys" className="hover:text-yellow-400 transition whitespace-nowrap">Toys</Link>
            <Link to="/products?category=grocery" className="hover:text-yellow-400 transition whitespace-nowrap">Grocery</Link>
            <Link to="/contact" className="hover:text-yellow-400 transition whitespace-nowrap">Contact</Link>
          </div>
          {isAdmin && (
            <Link to="/admin" className="bg-yellow-400 text-gray-900 text-xs font-bold px-4 py-1.5 rounded-full hover:bg-yellow-300 transition whitespace-nowrap shrink-0 ml-4">
              ⚙️ Admin Dashboard
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
