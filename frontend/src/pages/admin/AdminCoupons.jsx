import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import toast from 'react-hot-toast'

const toINR = (usd) => '₹' + Math.round(Number(usd) * 83).toLocaleString('en-IN')

const EMPTY = { code:'', description:'', discount_type:'percentage', discount_value:'', min_order_amount:'', max_uses:'', valid_until:'' }

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm]       = useState(EMPTY)
  const [saving, setSaving]   = useState(false)
  const [showForm, setShowForm] = useState(false)

  const load = async () => {
    try {
      const { data } = await api.get('/coupons')
      setCoupons(data || [])
    } catch { toast.error('Failed to load coupons') }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      // Convert min_order_amount from INR to USD for backend
      const payload = {
        ...form,
        code: form.code.toUpperCase().trim(),
        min_order_amount: form.min_order_amount ? (Number(form.min_order_amount) / 83).toFixed(2) : 0,
        max_uses: form.max_uses ? Number(form.max_uses) : null,
        valid_until: form.valid_until || null,
      }
      await api.post('/coupons', payload)
      toast.success('Coupon created!')
      setForm(EMPTY)
      setShowForm(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create coupon')
    }
    setSaving(false)
  }

  const toggleActive = async (coupon) => {
    try {
      await api.patch(`/coupons/${coupon.id}`, { is_active: !coupon.is_active })
      toast.success(coupon.is_active ? 'Coupon deactivated' : 'Coupon activated')
      load()
    } catch { toast.error('Failed to update') }
  }

  const deleteCoupon = async (id) => {
    if (!confirm('Delete this coupon?')) return
    try {
      await api.delete(`/coupons/${id}`)
      toast.success('Deleted')
      load()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link to="/admin" className="text-gray-400 hover:text-gray-600 text-sm">← Admin</Link>
        <h1 className="text-xl font-bold text-gray-800">Coupon / Discount Codes</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="ml-auto bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold text-sm px-4 py-2 rounded-xl transition"
        >
          {showForm ? '✕ Cancel' : '+ New Coupon'}
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">

        {/* Create Form */}
        {showForm && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-bold text-gray-800 mb-5">Create New Coupon</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Coupon Code *</label>
                <input required value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})}
                  placeholder="e.g. SAVE10"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-yellow-400" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Description</label>
                <input value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="e.g. 10% off on orders above ₹500"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Discount Type *</label>
                <select value={form.discount_type} onChange={e => setForm({...form, discount_type: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                  Discount Value * {form.discount_type === 'percentage' ? '(%)' : '(₹)'}
                </label>
                <input required type="number" min="0" value={form.discount_value}
                  onChange={e => setForm({...form, discount_value: e.target.value})}
                  placeholder={form.discount_type === 'percentage' ? '10' : '50'}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Min Order Amount (₹)</label>
                <input type="number" min="0" value={form.min_order_amount}
                  onChange={e => setForm({...form, min_order_amount: e.target.value})}
                  placeholder="e.g. 500"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Max Uses (blank = unlimited)</label>
                <input type="number" min="1" value={form.max_uses}
                  onChange={e => setForm({...form, max_uses: e.target.value})}
                  placeholder="e.g. 100"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Valid Until</label>
                <input type="date" value={form.valid_until} onChange={e => setForm({...form, valid_until: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" disabled={saving}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 rounded-xl transition disabled:opacity-50">
                  {saving ? 'Creating...' : '✓ Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Coupons List */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50">
            <h2 className="font-bold text-gray-800">All Coupons ({coupons.length})</h2>
          </div>
          {loading ? (
            <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" /></div>
          ) : coupons.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">🎟️</p>
              <p>No coupons yet. Create your first one!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {coupons.map(c => {
                const isExpired = c.valid_until && new Date(c.valid_until) < new Date()
                const usagePercent = c.max_uses ? Math.round((c.used_count / c.max_uses) * 100) : null
                return (
                  <div key={c.id} className={`px-6 py-5 flex items-center gap-4 ${!c.is_active || isExpired ? 'opacity-60' : ''}`}>
                    {/* Code */}
                    <div className="flex-shrink-0">
                      <div className="bg-yellow-100 text-yellow-800 font-mono font-extrabold text-lg px-4 py-2 rounded-xl tracking-wider">
                        {c.code}
                      </div>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800">
                        {c.discount_type === 'percentage' ? `${c.discount_value}% off` : `${toINR(c.discount_value / 83)} off`}
                        {c.min_order_amount > 0 && <span className="text-gray-400 font-normal text-sm"> (min {toINR(c.min_order_amount)})</span>}
                      </p>
                      <p className="text-sm text-gray-400 mt-0.5">{c.description || 'No description'}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs">
                        <span className="text-gray-400">
                          Used: <strong className="text-gray-700">{c.used_count}</strong>
                          {c.max_uses ? ` / ${c.max_uses}` : ' / ∞'}
                        </span>
                        {c.valid_until && (
                          <span className={`${isExpired ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
                            {isExpired ? '✕ Expired' : `Expires ${new Date(c.valid_until).toLocaleDateString('en-IN')}`}
                          </span>
                        )}
                        {usagePercent !== null && (
                          <div className="flex items-center gap-1">
                            <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${usagePercent >= 90 ? 'bg-red-400' : 'bg-yellow-400'}`} style={{ width: `${Math.min(100, usagePercent)}%` }} />
                            </div>
                            <span className="text-gray-400">{usagePercent}%</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status + Actions */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${c.is_active && !isExpired ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {isExpired ? 'Expired' : c.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <button onClick={() => toggleActive(c)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition ${c.is_active ? 'border-gray-200 text-gray-600 hover:bg-gray-50' : 'border-green-200 text-green-600 hover:bg-green-50'}`}>
                        {c.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => deleteCoupon(c.id)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 transition">
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
