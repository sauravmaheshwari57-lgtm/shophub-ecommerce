import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Spinner from '../../components/Spinner'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend
} from 'recharts'

function StatCard({ title, value, icon, color, sub }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 flex items-center gap-4 border border-gray-100">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl ${color}`}>{icon}</div>
      <div>
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-extrabold text-gray-800">{value ?? '—'}</p>
        {sub && <p className="text-xs text-green-600 font-medium">{sub}</p>}
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    processing: 'bg-purple-100 text-purple-700',
    shipped: 'bg-indigo-100 text-indigo-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    refunded: 'bg-gray-100 text-gray-700',
  }
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${colors[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}

export default function AdminDashboard() {
  const [data, setData]         = useState(null)
  const [loading, setLoading]   = useState(true)
  const [lowStock, setLowStock] = useState([])

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setData(data))
      .catch(console.error)
      .finally(() => setLoading(false))
    api.get('/admin/low-stock?threshold=5')
      .then(({ data }) => setLowStock(data || []))
      .catch(() => {})
  }, [])

  if (loading) return <div className="py-20"><Spinner /></div>
  if (!data) return <div className="text-center py-20 text-gray-400">Failed to load dashboard</div>

  const { stats, monthlyChart, bestSelling, recentOrders } = data

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-400 text-sm">Welcome back! Here is what is happening in your store.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard title="Total Revenue" value={`$${stats.totalRevenue}`} icon="💰" color="bg-yellow-50" />
        <StatCard title="Month Income" value={`$${stats.monthRevenue}`} icon="📅" color="bg-green-50" />
        <StatCard title="Annual Income" value={`$${stats.yearRevenue}`} icon="📈" color="bg-blue-50" />
        <StatCard title="Total Orders" value={stats.totalOrders} icon="🛒" color="bg-indigo-50" />
        <StatCard title="Total Products" value={stats.totalProducts} icon="📦" color="bg-purple-50" />
        <StatCard title="Total Users" value={stats.totalUsers} icon="👥" color="bg-pink-50" />
      </div>

      {/* Order Status Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-yellow-400 text-gray-900 rounded-2xl p-5 text-center shadow-sm">
          <p className="text-4xl font-extrabold">{stats.pendingOrders}</p>
          <p className="font-semibold mt-1">Pending Orders</p>
          <p className="text-xs mt-0.5 opacity-70">Waiting to be confirmed</p>
        </div>
        <div className="bg-indigo-500 text-white rounded-2xl p-5 text-center shadow-sm">
          <p className="text-4xl font-extrabold">{stats.onWayOrders}</p>
          <p className="font-semibold mt-1">On the Way</p>
          <p className="text-xs mt-0.5 opacity-70">Shipped to customers</p>
        </div>
        <div className="bg-green-500 text-white rounded-2xl p-5 text-center shadow-sm">
          <p className="text-4xl font-extrabold">{stats.deliveredOrders}</p>
          <p className="font-semibold mt-1">Delivered</p>
          <p className="text-xs mt-0.5 opacity-70">Successfully delivered</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-800 mb-4">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(val) => `$${val}`} />
              <Bar dataKey="revenue" fill="#facc15" radius={[6,6,0,0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Orders Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-800 mb-4">Monthly Orders</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="orders" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Best Selling Products */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Best Selling Products</h2>
            <Link to="/admin/products" className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold">View All</Link>
          </div>
          {bestSelling.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No sales yet</p>
          ) : (
            <div className="space-y-3">
              {bestSelling.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-lg font-extrabold text-gray-300 w-5">#{i + 1}</span>
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">📦</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.qty} units sold</p>
                  </div>
                  <p className="text-sm font-bold text-green-600">${p.revenue?.toFixed(2)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold">View All</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map(o => (
                <Link key={o.id} to="/admin/orders" className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition">
                  <div>
                    <p className="text-sm font-bold text-gray-800">#{o.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-xs text-gray-400">{o.profiles?.full_name || 'Customer'}</p>
                  </div>
                  <div className="text-center">
                    <StatusBadge status={o.status} />
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-800">${o.total_amount}</p>
                    <p className="text-xs text-gray-400">{new Date(o.created_at).toLocaleDateString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Low Stock Alerts */}
      {lowStock.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="font-bold text-gray-800">⚠️ Low Stock Alert</h2>
            <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full animate-pulse">
              {lowStock.length} products
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStock.map(p => (
              <Link key={p.id} to="/admin/products" className="flex items-center gap-3 border border-red-100 bg-red-50 rounded-xl p-3 hover:bg-red-100 transition">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  {p.images?.[0]
                    ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full bg-gray-200" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 line-clamp-1">{p.name}</p>
                  <p className="text-xs text-gray-400">{p.categories?.name}</p>
                </div>
                <span className={`text-xs font-extrabold px-2 py-1 rounded-lg flex-shrink-0 ${p.stock === 0 ? 'bg-red-500 text-white' : 'bg-orange-100 text-orange-700'}`}>
                  {p.stock === 0 ? 'OUT' : p.stock + ' left'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { to: '/admin/products', icon: '📦', label: 'Manage Products', sub: 'Add, edit, delete' },
            { to: '/admin/orders', icon: '🧾', label: 'Manage Orders', sub: 'Update order status' },
            { to: '/admin/users', icon: '👥', label: 'Registered Users', sub: 'View all user details' },
            { to: '/admin/returns', icon: '↩️', label: 'Return Orders', sub: 'Refund & return history' },
            { to: '/admin/transactions', icon: '❌', label: 'Failed Transactions', sub: 'Payment failures & double charges' },
            { to: '/admin/refunds', icon: '🏦', label: 'Bank Refunds', sub: 'Process & track refunds' },
            { to: '/admin/coupons', icon: '🎟️', label: 'Coupons', sub: 'Create & manage discount codes' },
            { to: '/products', icon: '🛍️', label: 'View Store', sub: 'See customer view' },
            { to: '/contact', icon: '💬', label: 'Contact Page', sub: 'Customer messages' },
          ].map(item => (
            <Link key={item.to} to={item.to} className="flex items-center gap-3 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 hover:border-yellow-300 transition">
              <span className="text-2xl">{item.icon}</span>
              <div>
                <p className="font-semibold text-gray-700 text-sm">{item.label}</p>
                <p className="text-xs text-gray-400">{item.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
