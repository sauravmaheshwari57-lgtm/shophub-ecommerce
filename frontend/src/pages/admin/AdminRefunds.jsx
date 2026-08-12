import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  pending:    'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  completed:  'bg-green-100 text-green-700',
  rejected:   'bg-red-100 text-red-700',
}

const REASON_LABELS = {
  failed_payment:  { label: 'Failed Payment',   icon: '❌', color: 'text-red-600' },
  double_charge:   { label: 'Double Charge',     icon: '⚠️', color: 'text-orange-600' },
  return_request:  { label: 'Return Request',    icon: '↩',  color: 'text-blue-600' },
  cancelled_order: { label: 'Cancelled Order',   icon: '🚫', color: 'text-gray-600' },
  other:           { label: 'Other',             icon: '📋', color: 'text-gray-500' },
}

function StatCard({ label, value, sub, color }) {
  return (
    <div className={`rounded-2xl p-5 border ${color}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">{label}</p>
      <p className="text-2xl font-extrabold">{value}</p>
      {sub && <p className="text-xs mt-1 opacity-60">{sub}</p>}
    </div>
  )
}

export default function AdminRefunds() {
  const [data, setData]       = useState({ refunds: [], summary: {}, total: 0 })
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('')
  const [page, setPage]       = useState(1)
  const [modal, setModal]     = useState(null)   // refund being actioned
  const [utrInput, setUtrInput] = useState('')
  const [saving, setSaving]   = useState(false)

  const load = async (status, pg) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: pg, limit: 20 })
      if (status) params.set('status', status)
      const { data: res } = await api.get(`/admin/refunds?${params}`)
      setData(res)
    } catch { /* handled below */ }
    setLoading(false)
  }

  useEffect(() => { load(filter, page) }, [filter, page])

  const toINR = (v) => '₹' + Math.round(Number(v) * 83).toLocaleString('en-IN')
  const toINRDirect = (v) => '₹' + Math.round(Number(v)).toLocaleString('en-IN')

  const updateStatus = async (id, status) => {
    setSaving(true)
    try {
      await api.patch(`/admin/refunds/${id}`, { status, bank_reference: utrInput || undefined })
      toast.success(`Refund marked as ${status}`)
      setModal(null)
      setUtrInput('')
      load(filter, page)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed')
    }
    setSaving(false)
  }

  const { refunds, summary, total } = data
  const pages = Math.ceil(total / 20)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link to="/admin" className="text-gray-400 hover:text-gray-600 text-sm">← Admin</Link>
        <h1 className="text-xl font-bold text-gray-800">Bank Refunds</h1>
        <span className="ml-2 bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
          {summary.pending || 0} Pending
        </span>
        <span className="ml-auto text-xs text-gray-400">{total} total records</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Refund Amount"
            value={toINRDirect(summary.totalAmount || 0)}
            color="bg-white border-gray-200 text-gray-800"
          />
          <StatCard
            label="Double Charge Cases"
            value={summary.doubleChargeCount ?? '—'}
            sub="Bank debited twice"
            color="bg-orange-50 border-orange-200 text-orange-800"
          />
          <StatCard
            label="Pending Refunds"
            value={summary.pending ?? '—'}
            sub="Awaiting action"
            color="bg-yellow-50 border-yellow-200 text-yellow-800"
          />
          <StatCard
            label="Refunds Completed"
            value={summary.completed ?? '—'}
            sub={toINRDirect(summary.completedAmount || 0) + ' returned'}
            color="bg-green-50 border-green-200 text-green-800"
          />
        </div>

        {/* Double Charge Banner */}
        {(summary.doubleChargeCount || 0) > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-bold text-orange-800">Double Charge Alert</p>
              <p className="text-sm text-orange-700 mt-0.5">
                {summary.doubleChargeCount} customer(s) were charged twice by the bank.
                These refunds must be processed within 5–7 banking days as per RBI guidelines.
              </p>
            </div>
          </div>
        )}

        {/* Filters + Table */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex border-b border-gray-100 px-4 pt-4 gap-1 flex-wrap">
            {[
              { key: '',           label: 'All Refunds' },
              { key: 'pending',    label: '🕐 Pending' },
              { key: 'processing', label: '⚙️ Processing' },
              { key: 'completed',  label: '✅ Completed' },
              { key: 'rejected',   label: '❌ Rejected' },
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
          ) : refunds.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">✅</p>
              <p className="font-medium">No refunds in this category</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                    <th className="text-left px-5 py-3 font-semibold">Refund Details</th>
                    <th className="text-left px-4 py-3 font-semibold">Customer</th>
                    <th className="text-left px-4 py-3 font-semibold">Reason</th>
                    <th className="text-right px-4 py-3 font-semibold">Amount</th>
                    <th className="text-left px-4 py-3 font-semibold">Bank Info</th>
                    <th className="text-left px-4 py-3 font-semibold">Status</th>
                    <th className="text-left px-4 py-3 font-semibold">Date</th>
                    <th className="text-center px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {refunds.map(r => {
                    const reasonInfo = REASON_LABELS[r.reason] || REASON_LABELS.other
                    const isDouble = r.reason === 'double_charge'
                    return (
                      <tr key={r.id} className={`hover:bg-gray-50 transition ${isDouble ? 'bg-orange-50/30' : ''}`}>
                        <td className="px-5 py-4">
                          <p className="font-mono text-xs text-gray-500">{r.id.slice(0,16)}…</p>
                          {r.payment_transactions?.gateway_txn_id && (
                            <p className="text-xs text-gray-400 mt-0.5">
                              Txn: {r.payment_transactions.gateway_txn_id.slice(0,18)}
                            </p>
                          )}
                          {r.order_id && (
                            <p className="text-xs text-indigo-500 mt-0.5">Order #{r.order_id.slice(0,8)}</p>
                          )}
                          {isDouble && (
                            <span className="inline-flex items-center gap-1 text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full mt-1 font-semibold">
                              ⚠️ Bank Debited Twice
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-800">{r.profiles?.full_name || '—'}</p>
                          <p className="text-xs text-gray-400">{r.refund_method?.replace('_', ' ')}</p>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`flex items-center gap-1.5 font-semibold text-xs ${reasonInfo.color}`}>
                            <span>{reasonInfo.icon}</span>
                            {reasonInfo.label}
                          </span>
                          {r.notes && (
                            <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-[180px]">{r.notes}</p>
                          )}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <p className="font-bold text-gray-900 text-base">{toINRDirect(r.amount)}</p>
                          <p className="text-xs text-gray-400">${(r.amount / 83).toFixed(2)}</p>
                        </td>
                        <td className="px-4 py-4">
                          {r.bank_name && (
                            <p className="font-medium text-gray-700 text-xs">{r.bank_name}</p>
                          )}
                          {r.bank_account && (
                            <p className="text-xs text-gray-500">A/C: {r.bank_account}</p>
                          )}
                          {r.bank_reference && (
                            <p className="text-xs text-green-600 font-mono mt-0.5">{r.bank_reference}</p>
                          )}
                          {!r.bank_reference && r.status === 'completed' && (
                            <p className="text-xs text-gray-400">No UTR</p>
                          )}
                          {r.payment_transactions?.payment_method && (
                            <p className="text-xs text-gray-400 capitalize mt-0.5">
                              via {r.payment_transactions.payment_method}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${STATUS_COLORS[r.status] || 'bg-gray-100 text-gray-600'}`}>
                            {r.status}
                          </span>
                          {r.processed_at && (
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(r.processed_at).toLocaleDateString('en-IN')}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4 text-xs text-gray-500 whitespace-nowrap">
                          {new Date(r.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
                        </td>
                        <td className="px-4 py-4 text-center">
                          {r.status === 'pending' && (
                            <button
                              onClick={() => { setModal(r); setUtrInput('') }}
                              className="bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-yellow-500 transition"
                            >
                              Process
                            </button>
                          )}
                          {r.status === 'processing' && (
                            <button
                              onClick={() => { setModal(r); setUtrInput(r.bank_reference || '') }}
                              className="bg-green-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-green-600 transition"
                            >
                              Complete
                            </button>
                          )}
                          {(r.status === 'completed' || r.status === 'rejected') && (
                            <span className="text-xs text-gray-300">Done</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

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

      {/* Process Refund Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-1">Process Refund</h2>
            <p className="text-sm text-gray-500 mb-5">
              {REASON_LABELS[modal.reason]?.icon} {REASON_LABELS[modal.reason]?.label} — <strong>{toINRDirect(modal.amount)}</strong>
            </p>

            <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-2 mb-5">
              <div className="flex justify-between"><span className="text-gray-500">Customer</span><span className="font-medium">{modal.profiles?.full_name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Bank</span><span className="font-medium">{modal.bank_name || '—'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Account</span><span className="font-medium">{modal.bank_account || '—'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Amount</span><span className="font-bold text-green-600">{toINRDirect(modal.amount)}</span></div>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">
                Bank UTR / Reference No. (optional)
              </label>
              <input
                value={utrInput}
                onChange={e => setUtrInput(e.target.value)}
                placeholder="e.g. UTR123456789012"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 font-mono"
              />
            </div>

            <div className="flex gap-3">
              {modal.status === 'pending' && (
                <button onClick={() => updateStatus(modal.id, 'processing')} disabled={saving}
                  className="flex-1 bg-blue-500 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 disabled:opacity-50 transition">
                  Mark Processing
                </button>
              )}
              <button onClick={() => updateStatus(modal.id, 'completed')} disabled={saving}
                className="flex-1 bg-green-500 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-green-600 disabled:opacity-50 transition">
                ✅ Mark Completed
              </button>
              <button onClick={() => updateStatus(modal.id, 'rejected')} disabled={saving}
                className="px-4 py-2.5 rounded-xl border border-red-300 text-red-600 font-bold text-sm hover:bg-red-50 disabled:opacity-50 transition">
                Reject
              </button>
            </div>

            <button onClick={() => setModal(null)} className="w-full mt-3 text-gray-400 text-sm hover:text-gray-600 py-1">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
