import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'
import { toINR } from '../utils/currency'

// ── Countdown hook ────────────────────────────────────────────
function useCountdown(targetDate) {
  const calc = () => {
    const diff = Math.max(0, new Date(targetDate) - Date.now())
    return {
      h: String(Math.floor(diff / 3600000)).padStart(2, '0'),
      m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
      s: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'),
    }
  }
  const [t, setT] = useState(calc)
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000)
    return () => clearInterval(id)
  }, [targetDate])
  return t
}

function Countdown({ target, light }) {
  const { h, m, s } = useCountdown(target)
  const box = light
    ? 'bg-white/20 text-white rounded-lg px-3 py-1.5 text-center min-w-[52px]'
    : 'bg-gray-900 text-white rounded-lg px-3 py-1.5 text-center min-w-[52px]'
  const label = light ? 'text-white/70' : 'text-gray-400'
  return (
    <div className="flex items-center gap-1.5">
      {[[h,'HRS'],[m,'MIN'],[s,'SEC']].map(([v,l], i) => (
        <div key={l} className="flex items-center gap-1.5">
          <div className={box}>
            <p className="text-xl font-extrabold leading-none">{v}</p>
            <p className={`text-xs font-semibold mt-0.5 ${label}`}>{l}</p>
          </div>
          {i < 2 && <span className="text-white font-bold text-lg">:</span>}
        </div>
      ))}
    </div>
  )
}

// Sale banners end times (rolling windows for demo)
const saleEnd1 = new Date(Date.now() + 7 * 3600000 + 26 * 60000)
const saleEnd2 = new Date(Date.now() + 12 * 3600000 + 45 * 60000)
const saleEnd3 = new Date(Date.now() + 3 * 3600000 + 15 * 60000)

const HERO_BANNERS = [
  {
    tag:    '⚡ Clearance',
    title:  'Final Clearance Blowout 💥',
    desc:   'Last chance to grab your favorites at up to 70% off. Everything must go!',
    badge:  'UP TO\n70% OFF',
    badgeColor: 'bg-yellow-400 text-gray-900',
    btn:    'Shop Clearance',
    link:   '/products',
    target: saleEnd1,
    bg:     'from-purple-900 via-purple-800 to-gray-900',
    img:    'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=900',
  },
  {
    tag:    '⚡ World Cup 2026',
    title:  '⚽ World Cup Fever',
    desc:   'Gear up for the biggest football event! Huge discounts on sports, electronics, and snacks.',
    badge:  'Up to\n30% OFF',
    badgeColor: 'bg-green-400 text-gray-900',
    btn:    'Shop World Cup Deals',
    link:   '/products?category=sports',
    target: saleEnd2,
    bg:     'from-green-900 via-green-800 to-gray-900',
    img:    'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=900',
  },
  {
    tag:    '🔥 Summer Sale',
    title:  'Weekend Mega Deals 🛍️',
    desc:   'Shop the biggest weekend sale ever. Fresh drops in fashion, bags, and accessories.',
    badge:  'UP TO\n60% OFF',
    badgeColor: 'bg-orange-400 text-gray-900',
    btn:    'Shop Weekend Deals',
    link:   '/products',
    target: saleEnd3,
    bg:     'from-blue-900 via-indigo-900 to-gray-900',
    img:    'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900',
  },
]

const PROMOS = [
  {
    tag:   'FEATURED PROMOTIONS',
    title: 'Weekend\nMega\nDeals',
    sub:   'TRENDING NOW',
    color: 'from-gray-900 to-slate-800',
    img:   'https://loremflickr.com/200/200/fashion,shoes?lock=11',
    link:  '/products',
  },
  {
    tag:   'TRENDING NOW',
    title: 'Weekend\nMega\nDeals',
    sub:   'UP TO 60% OFF',
    isBtn: true,
    color: 'from-blue-600 to-cyan-500',
    img:   'https://loremflickr.com/200/200/handbag,luxury?lock=22',
    link:  '/products?category=bags',
  },
  {
    tag:   'WORLDWIDE SHIPPING',
    title: 'Global\nTreasures',
    sub:   'DISCOVER MORE',
    isBtn: true,
    color: 'from-teal-800 to-cyan-900',
    img:   'https://loremflickr.com/200/200/jacket,clothing?lock=33',
    link:  '/products',
  },
]

export default function Home() {
  const [products, setProducts]   = useState([])
  const [deals, setDeals]         = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]     = useState(true)
  const [banner, setBanner]       = useState(0)
  const [email, setEmail]         = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const t = setInterval(() => setBanner(b => (b + 1) % HERO_BANNERS.length), 5000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    Promise.all([
      api.get('/products?limit=8&sort=created_at'),
      api.get('/products?limit=6&sort=price_asc'),
      api.get('/categories'),
    ])
      .then(([pRes, dRes, cRes]) => {
        setProducts(pRes.data.products || [])
        setDeals(dRes.data.products || [])
        setCategories(cRes.data || [])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const b = HERO_BANNERS[banner]

  return (
    <div className="bg-gray-100 min-h-screen">

      {/* ── Hero Flash Sale Banner ─────────────────────────── */}
      <div className={`relative bg-gradient-to-r ${b.bg} text-white overflow-hidden`} style={{ height: 380 }}>
        <img src={b.img} alt="sale" className="absolute inset-0 w-full h-full object-cover opacity-25 scale-105" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-8 h-full flex items-center">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full mb-4 backdrop-blur-sm">
              {b.tag}
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-3 leading-tight">{b.title}</h1>
            <p className="text-white/80 mb-5 text-sm leading-relaxed">{b.desc}</p>
            <div className="flex items-center gap-3 mb-5">
              <span className="text-white/70 text-sm font-medium flex items-center gap-1.5">⏱ Ends in</span>
              <Countdown target={b.target} light />
            </div>
            <Link to={b.link}
              className="inline-flex items-center gap-2 bg-white text-gray-900 font-bold px-7 py-3 rounded-full hover:bg-yellow-400 transition text-sm shadow-xl">
              ✦ {b.btn}
            </Link>
          </div>
        </div>

        {/* Badge */}
        <div className={`absolute top-6 right-8 ${b.badgeColor} font-extrabold text-center px-4 py-3 rounded-2xl shadow-lg leading-tight text-sm`}>
          {b.badge.split('\n').map((l,i) => <div key={i}>{l}</div>)}
        </div>

        {/* Dots */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
          {HERO_BANNERS.map((_, i) => (
            <button key={i} onClick={() => setBanner(i)}
              className={`rounded-full transition-all ${i === banner ? 'w-6 h-2.5 bg-yellow-400' : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'}`} />
          ))}
        </div>

        {/* Arrows */}
        <button onClick={() => setBanner(b => (b - 1 + HERO_BANNERS.length) % HERO_BANNERS.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/60 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl transition backdrop-blur-sm">
          ‹
        </button>
        <button onClick={() => setBanner(b => (b + 1) % HERO_BANNERS.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/60 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl transition backdrop-blur-sm">
          ›
        </button>
      </div>

      {/* ── Featured Promotions ───────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <span className="text-yellow-500 text-xl">✦</span>
            <h2 className="text-lg font-extrabold text-gray-800 tracking-wide uppercase">Featured Promotions</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-gray-500 hover:text-yellow-600 flex items-center gap-1 transition">
            SEE ALL ›
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {PROMOS.map((promo, i) => (
            <Link key={i} to={promo.link}
              className={`relative bg-gradient-to-br ${promo.color} rounded-2xl overflow-hidden text-white group hover:shadow-2xl transition-shadow`}
              style={{ minHeight: 200 }}>
              <div className="absolute top-4 left-4">
                <span className="text-xs font-bold tracking-widest text-white/70 uppercase">{promo.tag}</span>
              </div>
              <div className="absolute bottom-4 left-4 right-24">
                <h3 className="text-2xl font-extrabold leading-tight whitespace-pre-line">{promo.title}</h3>
                {promo.isBtn ? (
                  <div className="mt-3 inline-flex items-center gap-2 bg-white text-gray-900 font-bold text-xs px-4 py-2 rounded-full hover:bg-yellow-400 transition">
                    {promo.sub}
                  </div>
                ) : (
                  <p className="text-xs text-white/60 mt-2 font-semibold tracking-widest uppercase">{promo.sub}</p>
                )}
              </div>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 w-28 h-28 rounded-2xl overflow-hidden bg-white/10 backdrop-blur-sm border border-white/20 group-hover:scale-105 transition">
                <img src={promo.img} alt="promo" className="w-full h-full object-cover" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-5">Shop by Category</h2>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
              {categories.slice(0, 12).map(cat => (
                <Link key={cat.id} to={`/products?category=${cat.slug}`} className="flex flex-col items-center group">
                  <div className="w-16 h-16 rounded-full overflow-hidden mb-2 border-2 border-gray-100 group-hover:border-yellow-400 transition">
                    {cat.image_url
                      ? <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full bg-gradient-to-br from-yellow-100 to-orange-100 flex items-center justify-center text-xl font-bold text-yellow-700">{cat.name[0]}</div>}
                  </div>
                  <p className="text-xs font-semibold text-gray-700 group-hover:text-yellow-600 text-center transition">{cat.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Flash Deals ───────────────────────────────────── */}
      {deals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-gray-800">⚡ Flash Deals</h2>
                <Countdown target={saleEnd1} />
              </div>
              <Link to="/products" className="text-yellow-600 hover:text-yellow-700 font-semibold text-sm">See All →</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {deals.map(p => {
                const disc = p.compare_price ? Math.round(((p.compare_price - p.price) / p.compare_price) * 100) : null
                return (
                  <Link key={p.id} to={`/products/${p.id}`}
                    className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition group">
                    <div className="h-32 bg-gray-50 overflow-hidden relative">
                      <img src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                      {disc && (
                        <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-extrabold px-2 py-0.5 rounded-md">
                          -{disc}%
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-semibold text-gray-800 line-clamp-2 mb-1">{p.name}</p>
                      <p className="text-yellow-600 font-extrabold text-sm">{toINR(p.price)}</p>
                      {p.compare_price && <p className="text-xs text-gray-400 line-through">{toINR(p.compare_price)}</p>}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Latest Products ───────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-800">New Arrivals</h2>
            <Link to="/products" className="text-yellow-600 hover:text-yellow-700 font-semibold text-sm">View All →</Link>
          </div>
          {loading ? <Spinner /> : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Trust Badges ─────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-2xl shadow-sm py-6 px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: '🚚', title: 'Free Delivery',   sub: 'On orders over ₹500' },
              { icon: '↩️', title: '7 Days Return',   sub: 'Easy hassle-free returns' },
              { icon: '🔒', title: 'Secure Payment',  sub: '100% secure checkout' },
              { icon: '💬', title: '24/7 Support',    sub: 'Always here to help' },
            ].map(item => (
              <div key={item.title} className="flex flex-col items-center gap-2">
                <span className="text-3xl">{item.icon}</span>
                <p className="font-bold text-gray-800">{item.title}</p>
                <p className="text-sm text-gray-500">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter ────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 pb-10">
        <div className="relative bg-gradient-to-r from-gray-900 via-slate-800 to-gray-900 rounded-3xl overflow-hidden py-12 px-8">
          {/* Background glow */}
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl" />

          <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-white max-w-md">
              <h2 className="text-3xl font-extrabold leading-tight mb-3">
                Join our community &{' '}
                <span className="text-blue-400">get 10% off</span>{' '}
                your first order
              </h2>
              <p className="text-gray-400 text-sm leading-relaxed">
                Be the first to know about new arrivals, flash sales, and exclusive seasonal offers.
              </p>
            </div>
            <div className="w-full md:w-auto min-w-[340px]">
              {subscribed ? (
                <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6 text-center text-white">
                  <p className="text-2xl mb-2">🎉</p>
                  <p className="font-bold">You're subscribed!</p>
                  <p className="text-sm text-green-300 mt-1">Use code <strong>WELCOME20</strong> for 20% off</p>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="flex-1 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm"
                    />
                    <button
                      onClick={() => { if (email.includes('@')) setSubscribed(true) }}
                      className="bg-blue-500 hover:bg-blue-600 text-white font-extrabold px-6 py-3 rounded-xl transition text-sm tracking-wide">
                      SUBSCRIBE
                    </button>
                  </div>
                  <p className="text-gray-500 text-xs mt-2 pl-1">
                    BY SUBSCRIBING, YOU AGREE TO OUR PRIVACY POLICY AND TERMS OF SERVICE.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
