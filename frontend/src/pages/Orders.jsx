import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Spinner from '../components/Spinner'

const STATUS_STYLE = {
  pending:    'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-indigo-100 text-indigo-700',
  shipped:    'bg-purple-100 text-purple-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
  refunded:   'bg-gray-100 text-gray-600',
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/my-orders')
      .then(({ data }) => setOrders(data || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-6xl mb-5">📦</p>
          <p className="text-xl font-semibold text-gray-700 mb-2">No orders yet</p>
          <p className="text-gray-500 mb-8">Your orders will appear here once you shop</p>
          <Link to="/products" className="bg-indigo-600 text-white px-8 py-3 rounded-full hover:bg-indigo-700 transition font-semibold">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="block bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:border-indigo-300 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-gray-800">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-sm text-gray-400 mt-0.5">
                    {new Date(order.created_at).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${STATUS_STYLE[order.status] || 'bg-gray-100'}`}>
                    {order.status}
                  </span>
                  <p className="text-xl font-bold text-indigo-600 mt-1">${order.total_amount}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                <span>{order.order_items?.length || 0} item{(order.order_items?.length || 0) !== 1 ? 's' : ''}</span>
                <span>•</span>
                <span className={order.payment_status === 'paid' ? 'text-green-600 font-medium' : 'text-orange-500 font-medium'}>
                  Payment: {order.payment_status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}