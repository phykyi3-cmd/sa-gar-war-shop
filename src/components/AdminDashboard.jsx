import React, { useMemo, useState } from 'react'
import {
  Lock,
  Plus,
  Trash2,
  Edit3,
  Share2,
  Check,
  ArrowLeft,
  Package,
  ClipboardList,
  Settings,
  Power,
  Upload,
  Database,
} from 'lucide-react'
import {
  CATEGORIES,
  createProduct,
  deleteProduct,
  formatMMK,
  ORDER_STATUSES,
  updateOrderStatus,
  updateProduct,
  updateSettings,
} from '../lib/store'
import { isSupabaseConfigured } from '../lib/supabase'
import { ProductVisual } from './ProductVisual'
import { StatusBadge } from './StatusBadge'

const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '1234'
const QUICK_EMOJIS = ['🥗', '🍗', '🍜', '🍰', '🍟', '🧋', '🥟', '🍡', '🍩', '🥪', '🍪', '🥤']

export function AdminDashboard({
  products,
  orders,
  settings,
  onRefresh,
  onGoCustomer,
}) {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem('sgw_admin_unlocked') === '1'
  )
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState(false)

  const [tab, setTab] = useState('orders')
  const [copiedLink, setCopiedLink] = useState(false)

  // Product Form Modal
  const [editingProduct, setEditingProduct] = useState(null)
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'အကြော်/အသုပ်',
    price: '',
    description: '',
    image_url: '🍪',
    in_stock: true,
  })

  // Settings Form
  const [settingsForm, setSettingsForm] = useState(settings)
  const [settingsSaved, setSettingsSaved] = useState(false)
  const [tgTestStatus, setTgTestStatus] = useState('')

  const stats = useMemo(() => {
    const pendingCount = orders.filter((o) => o.status === 'pending').length
    const revenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total_price || 0), 0)
    return {
      totalOrders: orders.length,
      pendingCount,
      revenue,
    }
  }, [orders])

  const handleUnlock = (e) => {
    e.preventDefault()
    if (pinInput.trim() === ADMIN_PIN) {
      sessionStorage.setItem('sgw_admin_unlocked', '1')
      setUnlocked(true)
      setPinError(false)
    } else {
      setPinError(true)
    }
  }

  const handleShareShopLink = () => {
    const shareUrl = `${window.location.origin}/`
    navigator.clipboard?.writeText(shareUrl)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2000)
  }

  const handleToggleShopOpen = async () => {
    await updateSettings({ is_open: !settings.is_open })
    onRefresh?.()
  }

  const openAddProduct = () => {
    setEditingProduct(null)
    setProdForm({
      name: '',
      category: 'အကြော်/အသုပ်',
      price: '',
      description: '',
      image_url: '🍪',
      in_stock: true,
    })
    setProductModalOpen(true)
  }

  const openEditProduct = (product) => {
    setEditingProduct(product)
    setProdForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      description: product.description || '',
      image_url: product.image_url || '🍪',
      in_stock: product.in_stock,
    })
    setProductModalOpen(true)
  }

  const handleImageFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') return
      const img = new Image()
      img.onload = () => {
        const MAX_SIZE = 600
        let { width, height } = img
        if (width > MAX_SIZE || height > MAX_SIZE) {
          if (width > height) {
            height = Math.round((height * MAX_SIZE) / width)
            width = MAX_SIZE
          } else {
            width = Math.round((width * MAX_SIZE) / height)
            height = MAX_SIZE
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0, width, height)
        const compressed = canvas.toDataURL('image/jpeg', 0.78)
        setProdForm((prev) => ({ ...prev, image_url: compressed }))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProduct = async (e) => {
    e.preventDefault()
    if (editingProduct) {
      await updateProduct(editingProduct.id, {
        ...prodForm,
        price: Number(prodForm.price) || 0,
      })
    } else {
      await createProduct(prodForm)
    }
    setProductModalOpen(false)
    onRefresh?.()
  }

  const handleToggleStock = async (product) => {
    await updateProduct(product.id, { in_stock: !product.in_stock })
    onRefresh?.()
  }

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('ဒီမုန့်ကို ဖျက်မှာ သေချာပါသလား?')) return
    await deleteProduct(id)
    onRefresh?.()
  }

  const handleStatusChange = async (orderId, nextStatus) => {
    await updateOrderStatus(orderId, nextStatus)
    onRefresh?.()
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    await updateSettings(settingsForm)
    setSettingsSaved(true)
    onRefresh?.()
    setTimeout(() => setSettingsSaved(false), 2000)
  }

  const handleTestTelegram = async () => {
    if (!settingsForm.telegram_bot_token || !settingsForm.telegram_chat_id) {
      setTgTestStatus('Bot Token နဲ့ Chat ID နှစ်ခုလုံး ထည့်ပေးပါ။')
      return
    }
    setTgTestStatus('စမ်းပို့နေပါသည်...')
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${settingsForm.telegram_bot_token.trim()}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: settingsForm.telegram_chat_id.trim(),
            text: `🌼 ${settingsForm.shop_name || 'စကားဝါ'} — Telegram Notification ချိတ်ဆက်မှု အောင်မြင်ပါပြီ!`,
          }),
        }
      )
      const data = await res.json()
      if (data.ok) {
        setTgTestStatus('✓ Telegram ဆီ စမ်းသပ်စာ ရောက်သွားပါပြီ!')
      } else {
        setTgTestStatus(`✗ မအောင်မြင်ပါ: ${data.description || 'Token/Start ပြန်စစ်ပါ'}`)
      }
    } catch {
      setTgTestStatus('✗ ချိတ်ဆက်မှု မအောင်မြင်ပါ။')
    }
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#FFFBF5]">
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 border border-amber-200/80 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-center font-extrabold text-lg">
            ရောင်းသူ Admin Panel
          </h1>
          <p className="text-center text-xs text-stone-500 mt-1">
            {settings.shop_name} — PIN နံပါတ် ရိုက်ထည့်ပါ (Default: 1234)
          </p>

          <form onSubmit={handleUnlock} className="mt-5 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value)
                setPinError(false)
              }}
              placeholder="PIN (ဥပမာ - 1234)"
              className="w-full text-center tracking-widest text-lg font-bold px-4 py-3 rounded-2xl bg-amber-50/60 border border-amber-200 focus:border-amber-500 outline-none"
              autoFocus
            />
            {pinError && (
              <p className="text-xs text-rose-600 text-center font-semibold">
                PIN မှားနေပါတယ်။ ပြန်စမ်းကြည့်ပါ။
              </p>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#292018] hover:bg-[#3d3024] text-white font-bold text-sm cursor-pointer"
            >
              ဝင်ရောက်မယ်
            </button>
            <button
              type="button"
              onClick={onGoCustomer}
              className="w-full py-2.5 rounded-2xl text-stone-500 hover:text-stone-800 text-xs font-semibold cursor-pointer"
            >
              ← ဝယ်သူ စာမျက်နှာသို့ ပြန်သွားမယ်
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-12 bg-[#FAF7F2]">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onGoCustomer}
              className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
              title="ဝယ်သူ Page ကြည့်မယ်"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="font-extrabold text-sm sm:text-base text-[#292018]">
                {settings.shop_name} — Admin
              </h1>
              <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
                <Database className="w-3 h-3" />
                <span>
                  {isSupabaseConfigured
                    ? 'Supabase Live Sync'
                    : 'Local Demo Mode (Tab Sync)'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleShopOpen}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                settings.is_open
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{settings.is_open ? 'ဆိုင်ဖွင့်ထား' : 'ဆိုင်ပိတ်ထား'}</span>
            </button>

            <button
              onClick={handleShareShopLink}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Link ကူးပြီး!
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" /> Link Share မယ်
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5 space-y-5">
        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white p-3.5 rounded-2xl border border-stone-200/80">
            <div className="text-[11px] text-stone-500 font-semibold">
              အော်ဒါအသစ်
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-amber-600 mt-0.5">
              {stats.pendingCount}
            </div>
          </div>
          <div className="bg-white p-3.5 rounded-2xl border border-stone-200/80">
            <div className="text-[11px] text-stone-500 font-semibold">
              စုစုပေါင်း Order
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-[#292018] mt-0.5">
              {stats.totalOrders}
            </div>
          </div>
          <div className="bg-white p-3.5 rounded-2xl border border-stone-200/80">
            <div className="text-[11px] text-stone-500 font-semibold">
              ရောင်းရငွေ
            </div>
            <div className="text-base sm:text-xl font-extrabold text-emerald-700 mt-1 truncate">
              {formatMMK(stats.revenue)}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-stone-200/80">
          {[
            { id: 'orders', label: 'အော်ဒါများ', icon: ClipboardList, badge: stats.pendingCount },
            { id: 'products', label: 'မုန့်စာရင်း', icon: Package, badge: products.length },
            { id: 'settings', label: 'ဆိုင်ဆက်တင်', icon: Settings },
          ].map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id)
                  if (t.id === 'settings') setSettingsForm(settings)
                }}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-[#292018] text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
                {typeof t.badge === 'number' && t.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active
                        ? 'bg-amber-500 text-[#292018]'
                        : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* TAB 1: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200/80 text-stone-500 text-sm">
                အော်ဒါအသစ် မဝင်သေးပါ။ ဝယ်သူ Page မှ စမ်းသပ်မှာယူကြည့်နိုင်ပါတယ်။
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-extrabold text-sm text-amber-700 mr-2">
                        {order.order_code}
                      </span>
                      <span className="font-bold text-sm text-[#292018]">
                        {order.customer_name}
                      </span>
                      <span className="text-xs text-stone-500 ml-2">
                        ({order.customer_phone})
                      </span>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="text-xs text-stone-600 flex flex-wrap gap-x-4 gap-y-1">
                    <span>📍 {order.location}</span>
                    <span>💳 {order.payment_method}</span>
                    {order.note && <span>📝 {order.note}</span>}
                  </div>

                  <div className="bg-amber-50/60 rounded-xl p-3 text-xs space-y-1">
                    {order.items?.map((item, i) => (
                      <div key={i} className="flex justify-between">
                        <span className="font-medium">
                          {item.qty}× {item.name}
                        </span>
                        <span className="font-semibold">
                          {formatMMK(item.price * item.qty)}
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-amber-200/60 pt-1.5 mt-1.5 flex justify-between font-extrabold text-sm">
                      <span>စုစုပေါင်း</span>
                      <span className="text-amber-800">
                        {formatMMK(order.total_price)}
                      </span>
                    </div>
                  </div>

                  {/* Quick Status Action Buttons */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ORDER_STATUSES.map((s) => (
                      <button
                        key={s.key}
                        onClick={() => handleStatusChange(order.id, s.key)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                          order.status === s.key
                            ? 'bg-[#292018] text-white border-[#292018]'
                            : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-sm text-stone-700">
                ရောင်းချနေသော မုန့်များ ({products.length})
              </h2>
              <button
                onClick={openAddProduct}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>မုန့်အသစ်တင်မယ်</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl p-3 border border-stone-200/80 flex gap-3 items-center"
                >
                  <ProductVisual
                    imageUrl={product.image_url}
                    name={product.name}
                    className="w-20 h-20 rounded-xl shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm truncate">
                        {product.name}
                      </h3>
                      <span className="font-extrabold text-xs text-amber-700 shrink-0">
                        {formatMMK(product.price)}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 truncate mt-0.5">
                      {product.category}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <button
                        onClick={() => handleToggleStock(product)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                          product.in_stock
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {product.in_stock ? 'လက်ကျန်ရှိ' : 'ကုန်ပြီ'}
                      </button>
                      <button
                        onClick={() => openEditProduct(product)}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                        title="ပြင်မယ်"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                        title="ဖျက်မယ်"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SETTINGS */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-3xl p-5 border border-stone-200/80 space-y-4"
          >
            <h2 className="font-extrabold text-base">ဆိုင်အချက်အလက် ပြင်ဆင်ရန်</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  ဆိုင်နာမည် (အချိန်မရွေး ပြောင်းနိုင်)
                </label>
                <input
                  type="text"
                  value={settingsForm.shop_name || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, shop_name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  ဆိုင်စာတန်း (Tagline)
                </label>
                <input
                  type="text"
                  value={settingsForm.tagline || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, tagline: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  KBZPay / WavePay ဖုန်းနံပါတ်
                </label>
                <input
                  type="text"
                  value={settingsForm.kpay_number || ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      kpay_number: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  KPay / Wave အကောင့်နာမည်
                </label>
                <input
                  type="text"
                  value={settingsForm.kpay_name || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, kpay_name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="border-t border-stone-100 pt-4 space-y-3">
              <div className="text-xs font-bold text-stone-700">
                Telegram Bot Notification (Order ဝင်တာနဲ့ ဖုန်းမှာ Message တက်စေရန် — Optional)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={settingsForm.telegram_bot_token || ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      telegram_bot_token: e.target.value,
                    })
                  }
                  placeholder="Telegram Bot Token"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  value={settingsForm.telegram_chat_id || ''}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      telegram_chat_id: e.target.value,
                    })
                  }
                  placeholder="Telegram Chat ID"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm cursor-pointer"
              >
                {settingsSaved ? '✓ သိမ်းဆည်းပြီးပါပြီ!' : 'ဆက်တင် သိမ်းမယ်'}
              </button>
              <button
                type="button"
                onClick={handleTestTelegram}
                className="px-4 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs cursor-pointer"
              >
                Telegram စမ်းပို့ကြည့်မယ်
              </button>
              {tgTestStatus && (
                <span className="text-xs font-semibold text-stone-700">
                  {tgTestStatus}
                </span>
              )}
            </div>
          </form>
        )}
      </main>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white w-full max-w-md rounded-3xl p-5 space-y-3.5 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-extrabold text-base">
              {editingProduct ? 'မုန့်အချက်အလက် ပြင်ရန်' : 'မုန့်အသစ် ထည့်ရန်'}
            </h3>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                မုန့်အမည် *
              </label>
              <input
                required
                type="text"
                value={prodForm.name}
                onChange={(e) =>
                  setProdForm({ ...prodForm, name: e.target.value })
                }
                placeholder="ဥပမာ - ဘယာကြော် / မုန့်ဟင်းခါး"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  ဈေးနှုန်း (Ks) *
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={prodForm.price}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, price: e.target.value })
                  }
                  placeholder="2000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  အမျိုးအစား
                </label>
                <select
                  value={prodForm.category}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, category: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm outline-none focus:border-amber-500 bg-white"
                >
                  {CATEGORIES.filter((c) => c !== 'အားလုံး').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">
                အသေးစိတ် ဖော်ပြချက်
              </label>
              <input
                type="text"
                value={prodForm.description}
                onChange={(e) =>
                  setProdForm({ ...prodForm, description: e.target.value })
                }
                placeholder="ဥပမာ - ပူပူနွေးနွေး အချဉ်ရည်ပါပြီးသား"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1.5">
                ပုံ (Emoji ရွေးမယ် သို့မဟုတ် ဖုန်းထဲကပုံ တင်မယ်)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {QUICK_EMOJIS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => setProdForm({ ...prodForm, image_url: em })}
                    className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border cursor-pointer ${
                      prodForm.image_url === em
                        ? 'bg-amber-100 border-amber-500'
                        : 'bg-stone-50 border-stone-200'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <label className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-dashed border-stone-300 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>ဖုန်း/ကွန်ပျူတာမှ မုန့်ပုံရွေးတင်မယ်</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-stone-100 text-stone-700 font-bold text-sm cursor-pointer"
              >
                မလုပ်တော့ပါ
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm cursor-pointer"
              >
                သိမ်းမယ်
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
