import { useState, useEffect } from 'react'
import api from '../../services/api'
import Spinner from '../../components/Spinner'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-blue-100 text-blue-700',
  refunded: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

export default function AdminReturns() {
  const [returns, setReturns] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchReturns = () =>
    api.get('/admin/returns')
      .then(({ data }) => setReturns(data))
      .catch(console.error)
      .finally(() => setLoading(false))

  useEffect(() => { fetchReturns() }, [])

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/returns/${id}`, { status })
      toast.success(`Return marked as ${status}`)
      fetchReturns()
    } catch {
      toast.error('Failed to update')
    }
  }

  if (loading) return <div className="py-20"><Spinner /></div>

  const stats = {
    total: returns.length,
    pending: returns.filter(r => r.status === 'pending').length,
    approved: returns.filter(r => r.status === 'approved').length,
    refunded: returns.filter(r => r.status === 'refunded').length,
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-800">Return Orders</h1>
        <p className="text-gray-400 text-sm">Manage customer return requests and refund history</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Returns', value: stats.total, color: 'bg-gray-800 text-white' },
          { label: 'Pending', value: stats.pending, color: 'bg-yellow-400 text-gray-900' },
          { label: 'Approved', value: stats.approved, color: 'bg-blue-500 text-white' },
          { label: 'Refunded', value: stats.refunded, color: 'bg-green-500 text-white' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-5 text-center shadow-sm`}>
            <p className="text-3xl font-extrabold">{s.value}</p>
            <p className="text-sm font-semibold mt-1 opacity-90">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Returns Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">Return & Refund History</h2>
        </div>
        {returns.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-3">📦</p>
            <p className="font-semibold">No return requests yet</p>
            <p className="text-sm mt-1">Return requests from customers will appear here</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Return ID</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Customer</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Order</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Amount</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Payment</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Reason</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Status</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Date</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {returns.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-mono text-xs text-gray-500">#{r.id.slice(0,8).toUpperCase()}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{r.profiles?.full_name || '—'}</td>
                  <td className="px-6 py-4 font-mono text-xs text-indigo-600">#{r.order_id?.slice(0,8).toUpperCase()}</td>
                  <td className="px-6 py-4 font-bold text-gray-800">${r.orders?.total_amount || '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${r.orders?.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {r.orders?.payment_method || '—'} • {r.orders?.payment_status || '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{r.reason || '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${STATUS_COLORS[r.status] || 'bg-gray-100 text-gray-600'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    {r.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(r.id, 'approved')} className="bg-blue-500 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-blue-600 transition font-semibold">Approve</button>
                        <button onClick={() => updateStatus(r.id, 'rejected')} className="bg-red-500 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-red-600 transition font-semibold">Reject</button>
                      </div>
                    )}
                    {r.status === 'approved' && (
                      <button onClick={() => updateStatus(r.id, 'refunded')} className="bg-green-500 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-green-600 transition font-semibold">Mark Refunded</button>
                    )}
                    {(r.status === 'refunded' || r.status === 'rejected') && (
                      <span className="text-xs text-gray-400 italic">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
