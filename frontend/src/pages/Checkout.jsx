import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { toINR } from '../utils/currency'
import api from '../services/api'
import toast from 'react-hot-toast'

const FIELDS = [
  { name: 'full_name', label: 'Full Name', type: 'text', required: true, col: 'sm:col-span-2' },
  { name: 'phone', label: 'Phone Number', type: 'tel', col: 'sm:col-span-2' },
  { name: 'address_line1', label: 'Address Line 1', type: 'text', required: true, col: 'sm:col-span-2' },
  { name: 'address_line2', label: 'Address Line 2 (optional)', type: 'text', col: 'sm:col-span-2' },
  { name: 'city', label: 'City', type: 'text', required: true },
  { name: 'state', label: 'State / Province', type: 'text', required: true },
  { name: 'postal_code', label: 'Postal Code', type: 'text', required: true },
  { name: 'country', label: 'Country', type: 'text', required: true },
]

export default function Checkout() {
  const { cart, cartTotal, fetchCart } = useCart()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [addresses, setAddresses] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [couponCode, setCouponCode]   = useState('')
  const [coupon, setCoupon]           = useState(null) // applied coupon
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState('')
  const [form, setForm] = useState({
    full_name: '', phone: '', address_line1: '', address_line2: '',
    city: '', state: '', postal_code: '', country: 'India',
  })

  useEffect(() => {
    if (cart.length === 0) navigate('/cart')
  }, [cart])

  useEffect(() => {
    api.get('/users/addresses')
      .then(({ data }) => setAddresses(data || []))
      .catch(() => {})
  }, [])

  const cartTotalINR = cartTotal * 83
  const discountINR  = coupon ? coupon.discount_inr : 0
  const shipping     = cartTotalINR >= 500 ? 0 : 49
  const tax          = cartTotalINR * 0.18
  const total        = Math.max(0, cartTotalINR - discountINR) + shipping + tax

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponLoading(true); setCouponError('')
    try {
      const { data } = await api.post('/coupons/apply', { code: couponCode, cart_total: cartTotal })
      setCoupon(data)
      toast.success(`Coupon applied! You save ${toINR(data.discount_amount)}`)
    } catch (err) {
      setCouponError(err.response?.data?.error || 'Invalid coupon')
      setCoupon(null)
    }
    setCouponLoading(false)
  }

  const removeCoupon = () => { setCoupon(null); setCouponCode(''); setCouponError('') }

  const fillAddress = (addr) => {
    setForm({
      full_name: addr.full_name,
      phone: addr.phone || '',
      address_line1: addr.address_line1,
      address_line2: addr.address_line2 || '',
      city: addr.city,
      state: addr.state,
      postal_code: addr.postal_code,
      country: addr.country,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/orders', { shipping_address: form, coupon_code: coupon?.code || undefined })
      await fetchCart()
      toast.success('Order placed successfully!')
      navigate(`/orders/${data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-5">
          {/* Saved addresses */}
          {addresses.length > 0 && (
            <div className="bg-indigo-50 rounded-xl p-5">
              <p className="text-sm font-semibold text-gray-700 mb-3">Saved Addresses</p>
              <div className="space-y-2">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => fillAddress(addr)}
                    className="w-full text-left text-sm bg-white border border-gray-200 rounded-lg px-4 py-2.5 hover:border-indigo-400 transition"
                  >
                    <span className="font-medium">{addr.full_name}</span> — {addr.address_line1}, {addr.city}
                    {addr.is_default && <span className="ml-2 text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded">Default</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-bold text-gray-800 text-lg mb-5">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FIELDS.map(({ name, label, type, required, col = '' }) => (
                <div key={name} className={col}>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    {label}
                  </label>
                  <input
                    type={type}
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    required={required}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-bold text-gray-800 text-lg mb-4">Payment Method</h2>
            <div className="space-y-3">
              {[
                { id: 'cod', icon: '💵', label: 'Cash on Delivery', sub: 'Pay when your order arrives' },
                { id: 'card', icon: '💳', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Rupay' },
                { id: 'upi', icon: '📱', label: 'UPI', sub: 'GPay, PhonePe, Paytm' },
                { id: 'netbanking', icon: '🏦', label: 'Net Banking', sub: 'All major banks supported' },
              ].map(pm => (
                <label key={pm.id} className={`flex items-center gap-4 border-2 rounded-xl p-4 cursor-pointer transition ${paymentMethod === pm.id ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} className="accent-yellow-500" />
                  <span className="text-2xl">{pm.icon}</span>
                  <div>
                    <p className="font-semibold text-gray-800">{pm.label}</p>
                    <p className="text-xs text-gray-500">{pm.sub}</p>
                  </div>
                </label>
              ))}
            </div>
            {paymentMethod === 'card' && (
              <div className="mt-4 space-y-3">
                <input placeholder="Card Number" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="MM / YY" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                  <input placeholder="CVV" className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                </div>
                <input placeholder="Cardholder Name" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
              </div>
            )}
            {paymentMethod === 'upi' && (
              <div className="mt-4">
                <input placeholder="Enter UPI ID (e.g. name@upi)" className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-400 text-gray-900 py-3.5 rounded-xl hover:bg-yellow-500 transition font-bold text-lg disabled:opacity-50"
          >
            {loading ? 'Placing Order...' : `Place Order — ₹${Math.round(total).toLocaleString('en-IN')}`}
          </button>
        </form>

        {/* Summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sticky top-20">
            <h2 className="font-bold text-gray-800 text-lg mb-5">Order Summary</h2>
            <div className="space-y-3 mb-5 max-h-60 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-3 items-center text-sm">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {item.products?.images?.[0] ? (
                      <img src={item.products.images[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-200" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="line-clamp-1 text-gray-700 font-medium">{item.products?.name}</p>
                    <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-gray-800 flex-shrink-0">
                    {toINR(item.products?.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
            {/* Coupon Box */}
            <div className="border-t pt-4 mb-2">
              {!coupon ? (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Coupon / Promo Code</label>
                  <div className="flex gap-2">
                    <input
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value.toUpperCase())}
                      onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                      placeholder="Enter code"
                      className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    />
                    <button onClick={handleApplyCoupon} disabled={couponLoading}
                      className="bg-gray-800 text-white text-sm font-bold px-4 rounded-xl hover:bg-gray-900 transition disabled:opacity-50">
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                  {couponError && <p className="text-red-500 text-xs mt-1.5">{couponError}</p>}
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-green-700 text-sm">🎉 {coupon.code} applied!</p>
                    <p className="text-xs text-green-600">{coupon.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-700">−{toINR(coupon.discount_amount)}</p>
                    <button onClick={removeCoupon} className="text-xs text-gray-400 hover:text-red-500 mt-0.5">Remove</button>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{Math.round(cartTotalINR).toLocaleString('en-IN')}</span>
              </div>
              {discountINR > 0 && (
                <div className="flex justify-between text-green-600 font-semibold">
                  <span>Discount ({coupon?.code})</span>
                  <span>−₹{discountINR.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                {shipping === 0 ? (
                  <span className="text-green-600 font-semibold">FREE</span>
                ) : (
                  <span>₹{shipping}</span>
                )}
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (18%)</span>
                <span>₹{Math.round(tax).toLocaleString('en-IN')}</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-bold text-gray-800 text-base">
                <span>Total</span>
                <span className="text-yellow-600">₹{Math.round(total).toLocaleString('en-IN')}</span>
              </div>
              {shipping === 0 && <p className="text-green-600 text-xs font-medium text-center">🎉 Free delivery applied!</p>}
              {shipping > 0 && <p className="text-gray-400 text-xs text-center">Add ₹{Math.round(500 - cartTotalINR)} more for free delivery</p>}
              <p className="text-blue-600 text-xs font-medium text-center">↩ 7 Days Easy Return on all orders</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
