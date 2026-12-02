import React, { useMemo, useState } from 'react'
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  X,
  ClipboardList,
  MapPin,
  Phone,
  User,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  Home,
} from 'lucide-react'
import {
  CATEGORIES,
  createOrder,
  formatMMK,
  getMyOrderCodes,
} from '../lib/store'
import { ProductVisual } from './ProductVisual'
import { StatusBadge } from './StatusBadge'

export function CustomerShop({ products, orders, settings, onOrderCreated }) {
  const [selectedCategory, setSelectedCategory] = useState('အားလုံး')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState({})
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [myOrdersOpen, setMyOrdersOpen] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [copiedKpay, setCopiedKpay] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [lastOrderAt, setLastOrderAt] = useState(0)
  const [checkoutCode, setCheckoutCode] = useState('')

  const openCheckout = () => {
    setCheckoutError('')
    setCheckoutCode(`SGW-${Math.floor(1000 + Math.random() * 9000)}`)
    setCheckoutOpen(true)
  }

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    location: '',
    payment_method: 'COD',
    note: '',
  })

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === 'အားလုံး' || p.category === selectedCategory
      const q = search.trim().toLowerCase()
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      return matchCat && matchQuery
    })
  }, [products, selectedCategory, search])

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const product = products.find((p) => p.id === id)
        if (!product || qty <= 0) return null
        return { ...product, qty }
      })
      .filter(Boolean)
  }, [cart, products])

  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0)
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  )

  const myOrderCodes = getMyOrderCodes()
  const myOrders = useMemo(() => {
    return orders.filter((o) => myOrderCodes.includes(o.order_code))
  }, [orders, myOrderCodes])

  const latestActiveOrder = useMemo(() => {
    return myOrders.find((o) =>
      ['pending', 'preparing', 'delivering'].includes(o.status)
    )
  }, [myOrders])

  const addToCart = (id) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  }

  const removeFromCart = (id) => {
    setCart((prev) => {
      const nextQty = (prev[id] || 0) - 1
      if (nextQty <= 0) {
        const copy = { ...prev }
        delete copy[id]
        return copy
      }
      return { ...prev, [id]: nextQty }
    })
  }

  const handleCopyKpay = () => {
    navigator.clipboard?.writeText(settings.kpay_number || '')
    setCopiedKpay(true)
    setTimeout(() => setCopiedKpay(false), 1800)
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault()
    setCheckoutError('')
    if (!cartItems.length || submitting) return

    if (!settings.is_open) {
      setCheckoutError('လောလောဆယ် ဆိုင်ခဏပိတ်ထားပါတယ်။')
      return
    }

    const outOfStockItems = cartItems.filter((item) => !item.in_stock)
    if (outOfStockItems.length > 0) {
      setCheckoutError(
        `"${outOfStockItems[0].name}" လက်ကျန်ကုန်သွားပါပြီ။ ဈေးခြင်းထဲမှ ဖယ်ပြီးမှ ပြန်မှာပေးပါ။`
      )
      return
    }

    const cleanPhone = form.customer_phone.replace(/[\s-]/g, '')
    if (!form.customer_name.trim() || !form.location.trim()) {
      setCheckoutError('နာမည်နှင့် ပို့ရမည့်နေရာကို ပြည့်စုံစွာ ဖြည့်ပေးပါ။')
      return
    }
    if (!/^\+?\d{7,15}$/.test(cleanPhone)) {
      setCheckoutError('ဖုန်းနံပါတ် မှန်ကန်စွာ ထည့်ပေးပါ (ဥပမာ - 09xxxxxxxxx)။')
      return
    }

    const now = Date.now()
    if (now - lastOrderAt < 10000) {
      setCheckoutError('အော်ဒါတင်ပြီးစဖြစ်ပါသည်။ ခဏစောင့်ပြီးမှ ထပ်တင်ပါ။')
      return
    }

    setSubmitting(true)
    try {
      const created = await createOrder(
        {
          ...form,
          order_code: checkoutCode,
          customer_phone: cleanPhone,
          items: cartItems.map((i) => ({
            id: i.id,
            name: i.name,
            price: i.price,
            qty: i.qty,
          })),
          total_price: totalPrice,
        },
        settings
      )
      setLastOrderAt(Date.now())
      setCart({})
      setCheckoutOpen(false)
      setConfirmedOrder(created)
      onOrderCreated?.()
    } catch {
      setCheckoutError('အော်ဒါတင်ရာတွင် အမှားဖြစ်သွားပါသည်။ ထပ်စမ်းကြည့်ပါ။')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0D0B] text-zinc-100 pb-36">
      {/* Top Header (Clean, No Admin Button exposed to customers) */}
      <header className="sticky top-0 z-30 bg-[#0A0D0B]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-lime-300 to-lime-500 flex items-center justify-center text-black shadow-[0_0_20px_rgba(163,230,53,0.3)] shrink-0 text-xl">
              🌼
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg text-white truncate">
                  {settings.shop_name}
                </h1>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 border ${
                    settings.is_open
                      ? 'bg-lime-400/15 text-lime-300 border-lime-400/35'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                  }`}
                >
                  {settings.is_open ? '● ဖွင့်နေပြီ' : '● ပိတ်ထားသည်'}
                </span>
              </div>
              <p className="text-xs text-zinc-400 truncate">
                {settings.tagline}
              </p>
            </div>
          </div>

          <button
            onClick={() => setMyOrdersOpen(true)}
            className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#161D18] hover:bg-[#1E2821] border border-lime-400/25 text-lime-300 text-xs font-bold transition cursor-pointer shrink-0"
          >
            <ClipboardList className="w-4 h-4" />
            <span className="hidden sm:inline">Order များ</span>
            {myOrders.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-lime-400 text-black text-[10px] flex items-center justify-center font-extrabold">
                {myOrders.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4">
        {/* Closed Shop Banner */}
        {!settings.is_open && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs sm:text-sm font-medium flex items-center gap-2">
            <span>🌙</span>
            <span>
              လောလောဆယ် ဆိုင်ခဏပိတ်ထားပါတယ်ခင်ဗျာ။ ပြန်ဖွင့်ချိန်မှာ
              အော်ဒါတင်နိုင်ပါတယ်။
            </span>
          </div>
        )}

        {/* Live Active Order Banner */}
        {latestActiveOrder && (
          <button
            onClick={() => setMyOrdersOpen(true)}
            className="w-full text-left mb-4 p-3.5 rounded-2xl bg-[#141D16] border border-lime-400/40 shadow-[0_0_24px_rgba(163,230,53,0.08)] hover:border-lime-400/70 transition cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-lime-200">
                {latestActiveOrder.status === 'pending' &&
                  `⏳ အော်ဒါ (${latestActiveOrder.order_code}) ပို့ထားပြီးပါပြီ — ဆိုင်လက်ခံရန် စောင့်နေသည်`}
                {latestActiveOrder.status === 'preparing' &&
                  `✅ ဆိုင်က အော်ဒါ (${latestActiveOrder.order_code}) ကို လက်ခံလိုက်ပါပြီ! ပြင်ဆင်နေပါသည်`}
                {latestActiveOrder.status === 'delivering' &&
                  `🛵 သင့်အော်ဒါ (${latestActiveOrder.order_code}) ကို လာပို့နေပါပြီ!`}
              </div>
              <StatusBadge status={latestActiveOrder.status} />
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {[
                { key: 'pending', label: '၁။ တင်ပြီး' },
                { key: 'preparing', label: '၂။ လက်ခံပြီး' },
                { key: 'delivering', label: '၃။ ပို့နေပြီ' },
              ].map((step, idx) => {
                const orderIdx =
                  latestActiveOrder.status === 'pending'
                    ? 0
                    : latestActiveOrder.status === 'preparing'
                      ? 1
                      : 2
                const reached = idx <= orderIdx
                return (
                  <div
                    key={step.key}
                    className={`text-[10px] font-extrabold text-center py-1 rounded-lg ${
                      reached
                        ? 'bg-lime-400 text-black'
                        : 'bg-white/5 text-zinc-500 border border-white/10'
                    }`}
                  >
                    {step.label}
                  </div>
                )
              })}
            </div>
          </button>
        )}

        {/* Search Input */}
        <div className="relative mb-3.5">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="စားချင်တဲ့ မုန့်နာမည် ရှာကြည့်မယ်..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#131815] border border-white/10 focus:border-lime-400/60 focus:ring-2 focus:ring-lime-400/20 outline-none text-sm text-white placeholder:text-zinc-500"
          />
        </div>

        {/* Category Filter Pills (Lime Active Style) */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1 ${
                  active
                    ? 'bg-lime-400 text-black shadow-[0_0_16px_rgba(163,230,53,0.3)]'
                    : 'bg-[#131815] text-zinc-300 border border-white/10 hover:border-lime-400/35'
                }`}
              >
                {active && <span>✓</span>}
                <span>{cat}</span>
              </button>
            )
          })}
        </div>

        {/* Menu Header Banner Card (inspired by reference) */}
        <div className="mb-4 px-4 py-3 rounded-2xl bg-[#111713] border border-lime-400/25 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-lime-300">
              {selectedCategory === 'အားလုံး'
                ? `ရရှိနိုင်သော မုန့်မျိုးစုံ (${filteredProducts.length} မျိုး)`
                : `${selectedCategory} (${filteredProducts.length} မျိုး)`}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              ကြိုက်နှစ်သက်ရာ မုန့်ကို ရွေးချယ်ပြီး အလွယ်တကူ Order တင်နိုင်ပါသည်
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-[#131815] rounded-3xl border border-white/10">
            <div className="text-4xl mb-2">🍪</div>
            <p className="text-zinc-400 text-sm">
              မုန့်စာရင်း မရှိသေးပါ (သို့) ရှာမတွေ့ပါ။
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {filteredProducts.map((product) => {
              const qty = cart[product.id] || 0
              const unavailable = !product.in_stock || !settings.is_open
              return (
                <div
                  key={product.id}
                  className={`group bg-[#131815] rounded-3xl overflow-hidden border transition flex flex-col justify-between ${
                    qty > 0
                      ? 'border-lime-400/60 shadow-[0_0_20px_rgba(163,230,53,0.12)]'
                      : 'border-white/10 hover:border-lime-400/35'
                  } ${!product.in_stock ? 'opacity-55' : ''}`}
                >
                  <div>
                    <div className="relative overflow-hidden">
                      <ProductVisual
                        imageUrl={product.image_url}
                        name={product.name}
                        className="h-36 sm:h-40 w-full group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#131815] via-[#131815]/60 to-transparent" />
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-bold text-lime-200 bg-black/70 backdrop-blur-md border border-lime-400/25 px-2 py-0.5 rounded-full">
                        {product.category}
                      </span>
                      {!product.in_stock && (
                        <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
                          <span className="px-3 py-1 rounded-full bg-zinc-900 border border-white/15 text-zinc-200 text-xs font-bold">
                            ကုန်သွားပါပြီ
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="px-3 pt-1 pb-2">
                      <h3 className="font-bold text-sm text-white leading-snug line-clamp-2">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-3 pb-3 pt-1 flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-lime-400">
                      {formatMMK(product.price)}
                    </span>

                    {qty === 0 ? (
                      <button
                        disabled={unavailable}
                        onClick={() => addToCart(product.id)}
                        className="px-3 py-1.5 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:bg-zinc-800 disabled:text-zinc-500 text-black text-xs font-extrabold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>ထည့်မယ်</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 bg-[#0A0D0B] border border-lime-400/40 rounded-xl p-0.5">
                        <button
                          onClick={() => removeFromCart(product.id)}
                          className="w-6 h-6 rounded-lg bg-zinc-800 text-white flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-extrabold text-lime-300 w-4 text-center">
                          {qty}
                        </span>
                        <button
                          onClick={() => addToCart(product.id)}
                          className="w-6 h-6 rounded-lg bg-lime-400 text-black flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* Floating Cart Bar above Bottom Nav */}
      {totalCount > 0 && (
        <div className="fixed bottom-20 left-0 right-0 z-30 px-4">
          <div className="max-w-3xl mx-auto">
            <button
              onClick={openCheckout}
              className="w-full py-3.5 px-5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-black shadow-[0_8px_30px_rgba(163,230,53,0.35)] flex items-center justify-between transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-black text-lime-400 font-extrabold text-sm flex items-center justify-center">
                  {totalCount}
                </div>
                <div className="text-left">
                  <div className="text-[11px] font-bold text-black/70">
                    ဈေးခြင်းကြည့်ပြီး မှာမယ်
                  </div>
                  <div className="font-extrabold text-sm">
                    {formatMMK(totalPrice)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 font-extrabold text-sm">
                <ShoppingBag className="w-4 h-4" />
                <span>Order တင်မယ် →</span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Sleek Bottom Navigation Bar (inspired by reference app) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-[#0D110E]/95 backdrop-blur-xl border-t border-white/10">
        <div className="max-w-3xl mx-auto px-4 py-2 grid grid-cols-3 gap-2">
          <button
            onClick={() => {
              setCheckoutOpen(false)
              setMyOrdersOpen(false)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className={`py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold transition cursor-pointer ${
              !checkoutOpen && !myOrdersOpen
                ? 'bg-lime-400 text-black shadow-[0_0_16px_rgba(163,230,53,0.3)]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>မုန့်ဆိုင်</span>
          </button>

          <button
            onClick={() => {
              if (totalCount > 0) openCheckout()
            }}
            className={`relative py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold transition cursor-pointer ${
              checkoutOpen
                ? 'bg-lime-400 text-black'
                : totalCount > 0
                  ? 'text-lime-300 bg-lime-400/10'
                  : 'text-zinc-500'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>ဈေးခြင်း {totalCount > 0 ? `(${totalCount})` : ''}</span>
          </button>

          <button
            onClick={() => {
              setCheckoutOpen(false)
              setMyOrdersOpen(true)
            }}
            className={`py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold transition cursor-pointer ${
              myOrdersOpen
                ? 'bg-lime-400 text-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>ကျွန်ုပ်၏ Order</span>
          </button>
        </div>
      </nav>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#121714] text-zinc-100 border border-white/15 w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-[#121714] px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-extrabold text-lg text-white">
                အော်ဒါတင်ရန် (Checkout)
              </h2>
              <button
                onClick={() => setCheckoutOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitOrder} className="p-5 space-y-4">
              {checkoutError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs font-semibold">
                  ⚠️ {checkoutError}
                </div>
              )}

              {/* Cart Summary */}
              <div className="bg-[#0A0D0B] rounded-2xl p-3.5 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400">
                  <span>ရွေးထားသော မုန့်များ (အရေအတွက် ပြန်စစ်ပါ)</span>
                  <span className="text-lime-400">စုစုပေါင်း {totalCount} ခု</span>
                </div>
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-white">
                        {item.name}
                        {!item.in_stock && (
                          <span className="ml-1.5 text-[10px] text-rose-400 font-bold">
                            (ကုန်ပြီ)
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {formatMMK(item.price)} × {item.qty}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="w-6 h-6 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-extrabold text-lime-300 w-5 text-center">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        disabled={!item.in_stock}
                        onClick={() => addToCart(item.id)}
                        className="w-6 h-6 rounded-lg bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-black flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-zinc-200 w-20 text-right">
                        {formatMMK(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                ))}
                <div className="border-t border-white/10 pt-2 mt-2 flex items-center justify-between font-extrabold text-base">
                  <span>စုစုပေါင်း</span>
                  <span className="text-lime-400">{formatMMK(totalPrice)}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-zinc-400 mb-1 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> နာမည် *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.customer_name}
                    onChange={(e) =>
                      setForm({ ...form, customer_name: e.target.value })
                    }
                    placeholder="ဥပမာ - မောင်မောင် / မမြ"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0D0B] border border-white/15 focus:border-lime-400 outline-none text-sm text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400 mb-1 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> ဖုန်းနံပါတ် *
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.customer_phone}
                    onChange={(e) =>
                      setForm({ ...form, customer_phone: e.target.value })
                    }
                    placeholder="09-xxxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0D0B] border border-white/15 focus:border-lime-400 outline-none text-sm text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> ပို့ပေးရမည့် နေရာ (အတန်း / အဆောင်) *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="ဥပမာ - အဆောင် (၂) အခန်း ၂၀၄ / Canteen ဘေး"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0D0B] border border-white/15 focus:border-lime-400 outline-none text-sm text-white"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="text-xs font-bold text-zinc-400 mb-1.5 block">
                    ငွေပေးချေမှုပုံစံ
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'COD', label: 'လက်ငင်းငွေချေ (COD)' },
                      { id: 'KBZPay', label: 'KBZPay / WavePay' },
                    ].map((pm) => (
                      <button
                        type="button"
                        key={pm.id}
                        onClick={() =>
                          setForm({ ...form, payment_method: pm.id })
                        }
                        className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold transition cursor-pointer ${
                          form.payment_method === pm.id
                            ? 'bg-lime-400/15 border-lime-400 text-lime-300'
                            : 'bg-[#0A0D0B] border-white/15 text-zinc-400'
                        }`}
                      >
                        {pm.label}
                      </button>
                    ))}
                  </div>

                  {form.payment_method === 'KBZPay' && (
                    <div className="mt-2.5 p-3 rounded-xl bg-sky-500/10 border border-sky-400/30 text-xs text-sky-200 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold">
                          KPay / Wave: {settings.kpay_number}
                        </div>
                        <div className="text-sky-300/80">{settings.kpay_name}</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyKpay}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/30 text-sky-100 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKpay ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> ကူးပြီး
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> ကူးမယ်
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-400 mb-1 block">
                    မှတ်ချက် (မထည့်လည်းရ)
                  </label>
                  <input
                    type="text"
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    placeholder="ဥပမာ - ငရုတ်သီးလျှော့ပေးပါ / နေ့လယ် ၁၂ နာရီပို့ပေးပါ"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0D0B] border border-white/15 focus:border-lime-400 outline-none text-sm text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-black font-extrabold text-sm shadow-[0_6px_20px_rgba(163,230,53,0.3)] transition cursor-pointer"
              >
                {submitting
                  ? 'အော်ဒါတင်နေပါသည်...'
                  : `အော်ဒါအတည်ပြုမယ် (${formatMMK(totalPrice)})`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Order Confirmed Modal */}
      {confirmedOrder && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#131815] border border-lime-400/35 w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-lime-400/15 text-lime-400 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-extrabold text-lg text-white">
              အော်ဒါတင်ပြီးပါပြီ! 🎉
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Order Code:{' '}
              <span className="font-bold text-lime-400">
                {confirmedOrder.order_code}
              </span>
            </p>
            <div className="mt-4 p-3 rounded-2xl bg-lime-400/10 border border-lime-400/20 text-xs text-lime-200 flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                အော်ဒါအခြေအနေကို &ldquo;ကျွန်ုပ်၏ Order&rdquo; မှာ
                အချိန်မရွေး ကြည့်နိုင်ပါတယ်။
              </span>
            </div>
            <button
              onClick={() => {
                setConfirmedOrder(null)
                setMyOrdersOpen(true)
              }}
              className="mt-5 w-full py-3 rounded-2xl bg-lime-400 text-black font-extrabold text-sm cursor-pointer"
            >
              Order အခြေအနေ ကြည့်မယ်
            </button>
          </div>
        </div>
      )}

      {/* My Orders Tracking Modal */}
      {myOrdersOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#121714] border border-white/15 w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-[#121714] px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-extrabold text-lg text-white">
                ကျွန်ုပ်၏ Order များ
              </h2>
              <button
                onClick={() => setMyOrdersOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {myOrders.length === 0 ? (
                <div className="text-center py-10 text-zinc-400 text-sm">
                  အော်ဒါတင်ထားတာ မရှိသေးပါ။
                </div>
              ) : (
                myOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#0A0D0B] rounded-2xl p-4 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-lime-400">
                        {order.order_code}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="text-xs text-zinc-300 space-y-1">
                      {order.items?.map((it, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {it.qty}× {it.name}
                          </span>
                          <span>{formatMMK(it.price * it.qty)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-white/10 pt-2 flex items-center justify-between text-xs">
                      <span className="text-zinc-400">📍 {order.location}</span>
                      <span className="font-extrabold text-sm text-white">
                        {formatMMK(order.total_price)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
