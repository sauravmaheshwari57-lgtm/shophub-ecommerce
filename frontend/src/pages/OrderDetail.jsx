import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import Spinner from '../components/Spinner'
import { printInvoice } from '../utils/invoice'

const toINR = (usd) => '₹' + Math.round(Number(usd) * 83).toLocaleString('en-IN')

const STEPS = [
  { key: 'pending',    label: 'Order Placed',      icon: '📦' },
  { key: 'confirmed',  label: 'Confirmed',          icon: '✅' },
  { key: 'processing', label: 'Processing',         icon: '⚙️' },
  { key: 'shipped',    label: 'Shipped',            icon: '🚚' },
  { key: 'delivered',  label: 'Delivered',          icon: '🏠' },
]

const STATUS_STYLE = {
  pending:    'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-indigo-100 text-indigo-700',
  shipped:    'bg-purple-100 text-purple-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
  refunded:   'bg-gray-100 text-gray-600',
}

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder]   = useState(null)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get(`/orders/${id}`),
      api.get(`/orders/${id}/events`),
    ])
      .then(([orderRes, eventsRes]) => {
        setOrder(orderRes.data)
        setEvents(eventsRes.data || [])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (!order)  return <div className="text-center py-20 text-gray-500">Order not found.</div>

  const addr        = order.shipping_address || {}
  const currentStep = STEPS.findIndex(s => s.key === order.status)
  const isCancelled = ['cancelled', 'refunded'].includes(order.status)
  const subtotal    = Number(order.total_amount) + Number(order.discount_amount || 0)
  const discount    = Number(order.discount_amount || 0)
  const shipping    = Number(order.shipping_amount || 0)
  const tax         = Number(order.tax_amount || 0)

  // Map events to step keys for timestamps
  const eventMap = {}
  events.forEach(e => { if (!eventMap[e.status]) eventMap[e.status] = e })

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/orders" className="hover:text-yellow-600 transition">My Orders</Link>
        <span>›</span>
        <span className="text-gray-700 font-medium">#{order.id.slice(0,8).toUpperCase()}</span>
      </div>

      {/* Title + actions */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Order #{order.id.slice(0,8).toUpperCase()}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{new Date(order.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' })}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-sm font-semibold px-4 py-1.5 rounded-full capitalize ${STATUS_STYLE[order.status] || 'bg-gray-100 text-gray-600'}`}>
            {order.status}
          </span>
          <button
            onClick={() => printInvoice(order)}
            className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold text-sm px-4 py-2 rounded-xl transition"
          >
            🧾 Download Invoice
          </button>
        </div>
      </div>

      {/* Order Tracking Timeline */}
      {!isCancelled && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <h2 className="font-bold text-gray-800 mb-6">Order Tracking</h2>

          {/* Progress Bar */}
          <div className="relative flex items-start">
            <div className="absolute left-5 right-5 h-0.5 bg-gray-200 top-5 z-0">
              <div
                className="h-full bg-yellow-400 transition-all duration-700"
                style={{ width: currentStep >= 0 ? `${(currentStep / (STEPS.length - 1)) * 100}%` : '0%' }}
              />
            </div>
            {STEPS.map((step, i) => {
              const done    = i < currentStep
              const active  = i === currentStep
              const pending = i > currentStep
              const ev      = eventMap[step.key]
              return (
                <div key={step.key} className="relative z-10 flex-1 flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all
                    ${done   ? 'bg-yellow-400 border-yellow-400 shadow-md' :
                      active ? 'bg-yellow-400 border-yellow-400 shadow-lg ring-4 ring-yellow-100' :
                               'bg-white border-gray-200'}`}>
                    {done ? '✓' : step.icon}
                  </div>
                  <div className="text-center">
                    <p className={`text-xs font-semibold capitalize ${pending ? 'text-gray-300' : active ? 'text-yellow-600' : 'text-gray-700'}`}>
                      {step.label}
                    </p>
                    {ev && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(ev.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Event Log */}
          {events.length > 0 && (
            <div className="mt-6 border-t pt-4 space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Activity Log</p>
              {[...events].reverse().map(ev => (
                <div key={ev.id} className="flex items-start gap-3 text-sm">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full mt-1.5 flex-shrink-0" />
                  <div className="flex-1">
                    <span className="font-medium capitalize text-gray-700">{ev.status}</span>
                    {ev.note && <span className="text-gray-400"> — {ev.note}</span>}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {new Date(ev.created_at).toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        {/* Order Info */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-gray-800 mb-4">Order Info</h2>
          <div className="space-y-2.5 text-sm">
            {[
              ['Order ID',   order.id.slice(0,8).toUpperCase()],
              ['Payment',    order.payment_method?.toUpperCase() || 'COD'],
              ['Pay Status', order.payment_status],
              ...(order.coupon_code ? [['Coupon', order.coupon_code]] : []),
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between">
                <span className="text-gray-500">{label}</span>
                <span className={`font-medium ${
                  label === 'Pay Status' && order.payment_status === 'paid' ? 'text-green-600' :
                  label === 'Pay Status' ? 'text-orange-500' :
                  label === 'Coupon' ? 'text-green-600 font-bold' : 'text-gray-700'
                }`}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-gray-800 mb-4">Shipping Address</h2>
          <div className="text-sm text-gray-600 space-y-1">
            <p className="font-semibold text-gray-800">{addr.full_name}</p>
            {addr.phone && <p>{addr.phone}</p>}
            <p>{addr.address_line1}</p>
            {addr.address_line2 && <p>{addr.address_line2}</p>}
            <p>{addr.city}, {addr.state} {addr.postal_code}</p>
            <p>{addr.country}</p>
          </div>
        </div>
      </div>

      {/* Items + Bill */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-gray-800 mb-5">Items Ordered</h2>
        <div className="divide-y divide-gray-50">
          {order.order_items?.map(item => (
            <div key={item.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
              <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                {item.product_image
                  ? <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-gray-200" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 line-clamp-1">{item.product_name}</p>
                <p className="text-sm text-gray-400">Qty: {item.quantity} × {toINR(item.price)}</p>
              </div>
              <p className="font-bold text-gray-800 flex-shrink-0">{toINR(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 mt-4 pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>Subtotal</span>
            <span>{toINR(subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Delivery</span>
            {shipping === 0
              ? <span className="text-green-600 font-semibold">FREE</span>
              : <span>{toINR(shipping)}</span>}
          </div>
          <div className="flex justify-between text-gray-500">
            <span>GST (18%)</span>
            <span>{toINR(tax)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-green-600 font-semibold">
              <span>Discount {order.coupon_code && `(${order.coupon_code})`}</span>
              <span>−{toINR(discount)}</span>
            </div>
          )}
          <div className="border-t pt-3 flex justify-between font-bold text-gray-900 text-base">
            <span>Total Paid</span>
            <span className="text-yellow-600 text-lg">{toINR(order.total_amount)}</span>
          </div>
          <p className="text-center text-xs text-blue-600 font-medium pt-1">↩ 7 Days Easy Return on all orders</p>
        </div>
      </div>
    </div>
  )
}
