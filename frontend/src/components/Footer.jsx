import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between gap-6 mb-6">
          <div>
            <p className="text-2xl font-bold text-white mb-2">ShopHub</p>
            <p className="text-sm">Your one-stop online shopping destination.</p>
          </div>
          <div className="flex gap-8 text-sm">
            <div>
              <p className="text-white font-semibold mb-2">Shop</p>
              <div className="space-y-1">
                <Link to="/products" className="block hover:text-white transition">All Products</Link>
              </div>
            </div>
            <div>
              <p className="text-white font-semibold mb-2">Account</p>
              <div className="space-y-1">
                <Link to="/login" className="block hover:text-white transition">Login</Link>
                <Link to="/register" className="block hover:text-white transition">Register</Link>
                <Link to="/orders" className="block hover:text-white transition">My Orders</Link>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-700 pt-4 text-center text-xs">
          © {new Date().getFullYear()} ShopHub. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
