import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

const STATUS_COLORS = {
  success:   'bg-green-100 text-green-700',
  failed:    'bg-red-100 text-red-700',
  pending:   'bg-yellow-100 text-yellow-700',
  duplicate: 'bg-orange-100 text-orange-700',
  refunded:  'bg-gray-100 text-gray-600',
}

const METHOD_ICONS = { card: '💳', upi: '📱', netbanking: '🏦', cod: '💵', wallet: '👛' }

function StatCard({ label, value, sub, color }) {
  return (
    <div className={`rounded-2xl p-5 border ${color}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">{label}</p>
      <p className="text-2xl font-extrabold">{value}</p>
      {sub && <p className="text-xs mt-1 opacity-60">{sub}</p>}
    </div>
  )
}

export default function AdminTransactions() {
  const [data, setData]     = useState({ transactions: [], summary: {}, total: 0 })
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [page, setPage]     = useState(1)

  const load = async (status, pg) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: pg, limit: 20 })
      if (status) params.set('status', status)
      const { data: res } = await api.get(`/admin/transactions?${params}`)
      setData(res)
    } catch { /* handled below */ }
    setLoading(false)
  }

  useEffect(() => { load(filter, page) }, [filter, page])

  const toINR = (v) => '₹' + Math.round(Number(v) * 83).toLocaleString('en-IN')

  const { transactions, summary, total } = data
  const pages = Math.ceil(total / 20)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link to="/admin" className="text-gray-400 hover:text-gray-600 text-sm">← Admin</Link>
        <h1 className="text-xl font-bold text-gray-800">Payment Transactions</h1>
        <span className="ml-auto text-xs text-gray-400">{total} total records</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Transactions" value={summary.total ?? '—'} color="bg-white border-gray-200 text-gray-800" />
          <StatCard label="Successful" value={summary.success ?? '—'} color="bg-green-50 border-green-200 text-green-800" />
          <StatCard
            label="Failed Transactions"
            value={summary.failed ?? '—'}
            sub={summary.failedAmount ? `${toINR(summary.failedAmount / 83)} at risk` : ''}
            color="bg-red-50 border-red-200 text-red-800"
          />
          <StatCard
            label="Double Charges"
            value={summary.duplicate ?? '—'}
            sub={summary.duplicateAmount ? `${toINR(summary.duplicateAmount / 83)} to refund` : ''}
            color="bg-orange-50 border-orange-200 text-orange-800"
          />
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex border-b border-gray-100 px-4 pt-4 gap-1 flex-wrap">
            {[
              { key: '',          label: 'All' },
              { key: 'failed',    label: '❌ Failed' },
              { key: 'duplicate', label: '⚠️ Double Charged' },
              { key: 'success',   label: '✅ Success' },
              { key: 'refunded',  label: '↩ Refunded' },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => { setFilter(f.key); setPage(1) }}
                className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 -mb-px transition ${filter === f.key ? 'border-yellow-400 text-yellow-700 bg-yellow-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">🔍</p>
              <p className="font-medium">No transactions found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                    <th className="text-left px-5 py-3 font-semibold">Transaction</th>
                    <th className="text-left px-4 py-3 font-semibold">Customer</th>
                    <th className="text-left px-4 py-3 font-semibold">Method</th>
                    <th className="text-right px-4 py-3 font-semibold">Amount</th>
                    <th className="text-left px-4 py-3 font-semibold">Status</th>
                    <th className="text-left px-4 py-3 font-semibold">Failure Reason</th>
                    <th className="text-left px-4 py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {transactions.map(txn => (
                    <tr key={txn.id} className={`hover:bg-gray-50 transition ${txn.is_duplicate ? 'bg-orange-50/40' : ''}`}>
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs text-gray-500">{txn.gateway_txn_id || txn.id.slice(0,16) + '…'}</p>
                        {txn.bank_reference && (
                          <p className="text-xs text-gray-400 mt-0.5">UTR: {txn.bank_reference}</p>
                        )}
                        {txn.is_duplicate && (
                          <span className="inline-flex items-center gap-1 text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full mt-1 font-semibold">
                            ⚠️ Double Charge
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-gray-800">{txn.profiles?.full_name || '—'}</p>
                        {txn.order_id && (
                          <p className="text-xs text-indigo-500 mt-0.5">Order #{txn.order_id.slice(0,8)}</p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span className="flex items-center gap-1.5 text-gray-700">
                          <span className="text-lg">{METHOD_ICONS[txn.payment_method] || '💰'}</span>
                          <span className="capitalize font-medium">{txn.payment_method}</span>
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p className="font-bold text-gray-900">{toINR(txn.amount / 83)}</p>
                        <p className="text-xs text-gray-400">${txn.amount}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${STATUS_COLORS[txn.status] || 'bg-gray-100 text-gray-600'}`}>
                          {txn.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 max-w-xs">
                        {txn.failure_reason ? (
                          <p className="text-xs text-red-600 leading-relaxed">{txn.failure_reason}</p>
                        ) : (
                          <span className="text-xs text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-gray-500 whitespace-nowrap">
                        {new Date(txn.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 py-4 border-t border-gray-100">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 rounded-xl border text-sm font-medium hover:bg-gray-50 disabled:opacity-40">← Prev</button>
              <span className="px-4 py-2 text-sm text-gray-500">Page {page} of {pages}</span>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="px-4 py-2 rounded-xl border text-sm font-medium hover:bg-gray-50 disabled:opacity-40">Next →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
