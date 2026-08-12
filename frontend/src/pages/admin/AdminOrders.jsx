import { useState, useEffect } from 'react'
import api from '../../services/api'
import Spinner from '../../components/Spinner'
import toast from 'react-hot-toast'

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']
const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded']

const STATUS_STYLE = {
  pending:    'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-indigo-100 text-indigo-700',
  shipped:    'bg-purple-100 text-purple-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
  refunded:   'bg-gray-100 text-gray-600',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [filterStatus, setFilterStatus] = useState('')
  const [selected, setSelected] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [updateForm, setUpdateForm] = useState({ status: '', payment_status: '' })

  const load = () => {
    setLoading(true)
    const params = new URLSearchParams({ page, limit: 10 })
    if (filterStatus) params.set('status', filterStatus)
    api.get(`/orders?${params}`)
      .then(({ data }) => {
        setOrders(data.orders || [])
        setPages(data.pages || 1)
        setTotal(data.total || 0)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, filterStatus])

  const openOrder = (o) => {
    setSelected(o)
    setUpdateForm({ status: o.status, payment_status: o.payment_status })
  }

  const handleUpdate = async () => {
    setUpdating(true)
    try {
      await api.put(`/orders/${selected.id}/status`, updateForm)
      toast.success('Order updated!')
      setSelected(null)
      load()
    } catch {
      toast.error('Update failed')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Orders</h1>
          <p className="text-gray-500 text-sm">{total} total orders</p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1) }}
          className="border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No orders found.</div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Order', 'Customer', 'Amount', 'Status', 'Payment', 'Date', 'Action'].map((h) => (
                    <th key={h} className="text-left px-5 py-3.5 font-semibold text-gray-600 text-xs uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50 transition">
                    <td className="px-5 py-4 font-mono font-medium text-gray-700">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-5 py-4 text-gray-600">{o.profiles?.full_name || 'Unknown'}</td>
                    <td className="px-5 py-4 font-bold text-indigo-600">${o.total_amount}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${STATUS_STYLE[o.status]}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-medium ${o.payment_status === 'paid' ? 'text-green-600' : 'text-orange-500'}`}>
                        {o.payment_status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs">
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => openOrder(o)}
                        className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition font-medium"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                    p === page ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:border-indigo-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Order Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between">
              <div>
                <h2 className="font-bold text-lg text-gray-800">Order #{selected.id.slice(0, 8).toUpperCase()}</h2>
                <p className="text-sm text-gray-500">{selected.profiles?.full_name || 'Unknown customer'}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>

            <div className="p-6 space-y-5">
              {/* Items */}
              <div>
                <h3 className="font-semibold text-gray-700 text-sm mb-3">Items</h3>
                <div className="space-y-2">
                  {selected.order_items?.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{item.product_name} × {item.quantity}</span>
                      <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t mt-3 pt-3 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-indigo-600">${selected.total_amount}</span>
                </div>
              </div>

              {/* Shipping */}
              <div>
                <h3 className="font-semibold text-gray-700 text-sm mb-2">Shipping Address</h3>
                <p className="text-sm text-gray-600">
                  {selected.shipping_address.full_name}, {selected.shipping_address.address_line1},{' '}
                  {selected.shipping_address.city}, {selected.shipping_address.state}
                </p>
              </div>

              {/* Update Status */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-4">
                <h3 className="font-semibold text-gray-700 text-sm">Update Order</h3>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Order Status</label>
                  <select
                    value={updateForm.status}
                    onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Payment Status</label>
                  <select
                    value={updateForm.payment_status}
                    onChange={(e) => setUpdateForm({ ...updateForm, payment_status: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleUpdate}
                  disabled={updating}
                  className="w-full bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 transition font-semibold disabled:opacity-50"
                >
                  {updating ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
