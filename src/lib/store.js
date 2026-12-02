import { supabase, isSupabaseConfigured } from './supabase'

const STORAGE_KEYS = {
  PRODUCTS: 'sgw_products_v1',
  ORDERS: 'sgw_orders_v1',
  SETTINGS: 'sgw_settings_v1',
  MY_ORDER_CODES: 'sgw_my_orders_v1',
}

export const CATEGORIES = [
  'အားလုံး',
  'အကြော်/အသုပ်',
  'အချိုပွဲ/ကိတ်',
  'ခေါက်ဆွဲ/မုန့်ဟင်းခါး',
  'အအေး/လက်ဖက်ရည်',
]

export const ORDER_STATUSES = [
  { key: 'pending', label: 'အော်ဒါအသစ်', color: 'amber' },
  { key: 'preparing', label: 'ပြင်ဆင်နေပြီ', color: 'blue' },
  { key: 'delivering', label: 'ပို့ဆောင်နေပြီ', color: 'purple' },
  { key: 'completed', label: 'ပို့ပြီးပါပြီ', color: 'emerald' },
  { key: 'cancelled', label: 'ပယ်ဖျက်ပြီး', color: 'rose' },
]

export const DEFAULT_SETTINGS = {
  shop_name: 'စကားဝါ (Sa Gar War)',
  tagline: 'ကျောင်းတွင်း လတ်ဆတ်တဲ့ မုန့်မျိုးစုံ 🌼',
  kpay_number: '09-777-888-999',
  kpay_name: 'Sa Gar War Snack Shop',
  telegram_bot_token: import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '',
  telegram_chat_id: import.meta.env.VITE_TELEGRAM_CHAT_ID || '',
  is_open: true,
}

export const INITIAL_PRODUCTS = [
  {
    id: 'p1',
    name: 'လက်ဖက်သုပ် ရှယ်',
    category: 'အကြော်/အသုပ်',
    price: 2500,
    description: 'ပဲကြော်စုံ၊ နှမ်းလှော်၊ ကြက်သွန်ဖြူ၊ ငရုတ်သီးစိမ်း မွှေးမွှေးလေး',
    image_url: '🥗',
    in_stock: true,
  },
  {
    id: 'p2',
    name: 'ကြက်ကြော် ကြွပ်ကြွပ် (၃ ခု)',
    category: 'အကြော်/အသုပ်',
    price: 3500,
    description: 'အပြင်ကြွပ် အတွင်းနူး၊ အချဉ်ရည်အထုပ်လေး ပါပြီးသား',
    image_url: '🍗',
    in_stock: true,
  },
  {
    id: 'p3',
    name: 'ရှမ်းခေါက်ဆွဲ အရည်/အသုပ်',
    category: 'ခေါက်ဆွဲ/မုန့်ဟင်းခါး',
    price: 3000,
    description: 'ကြက်သားနှစ်၊ မြေပဲထောင်း၊ မုန်ညင်းချဉ် အစုံအလင်',
    image_url: '🍜',
    in_stock: true,
  },
  {
    id: 'p4',
    name: 'ချောကလက် ကိတ်တုံး',
    category: 'အချိုပွဲ/ကိတ်',
    price: 2000,
    description: 'နူးအိပြီး အချိုမလေးတဲ့ ချောကလက်ကိတ် လတ်လတ်ဆတ်ဆတ်',
    image_url: '🍰',
    in_stock: true,
  },
  {
    id: 'p5',
    name: 'အာလူးကြော် ချိစ်အရသာ',
    category: 'အကြော်/အသုပ်',
    price: 1500,
    description: 'စာကျက်ရင်း စားလို့ကောင်းတဲ့ ကြွပ်ရွတဲ့ အာလူးကြော်',
    image_url: '🍟',
    in_stock: true,
  },
  {
    id: 'p6',
    name: 'မြန်မာလက်ဖက်ရည် အေး',
    category: 'အအေး/လက်ဖက်ရည်',
    price: 1800,
    description: 'ချိုဆိမ့်မွှေး ရေခဲစိမ် လက်ဖက်ရည်အေး တစ်ခွက်',
    image_url: '🧋',
    in_stock: true,
  },
]

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    window.dispatchEvent(new Event('sgw-local-update'))
  } catch (e) {
    console.error('localStorage write error', e)
  }
}

export function formatMMK(amount) {
  return `${Number(amount || 0).toLocaleString('en-US')} Ks`
}

export function getMyOrderCodes() {
  return readLocal(STORAGE_KEYS.MY_ORDER_CODES, [])
}

export function saveMyOrderCode(code) {
  const existing = getMyOrderCodes()
  if (!existing.includes(code)) {
    writeLocal(STORAGE_KEYS.MY_ORDER_CODES, [code, ...existing].slice(0, 20))
  }
}

// --- SETTINGS ---
export async function fetchSettings() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('shop_settings')
      .select('*')
      .eq('id', 1)
      .single()
    if (!error && data) {
      return {
        ...DEFAULT_SETTINGS,
        ...data,
        telegram_bot_token:
          data.telegram_bot_token || DEFAULT_SETTINGS.telegram_bot_token,
        telegram_chat_id:
          data.telegram_chat_id || DEFAULT_SETTINGS.telegram_chat_id,
      }
    }
  }
  const saved = readLocal(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    telegram_bot_token:
      saved.telegram_bot_token || DEFAULT_SETTINGS.telegram_bot_token,
    telegram_chat_id:
      saved.telegram_chat_id || DEFAULT_SETTINGS.telegram_chat_id,
  }
}

export async function updateSettings(updates) {
  const current = await fetchSettings()
  const next = { ...current, ...updates }
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('shop_settings')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', 1)
      .select()
      .single()
    if (!error && data) return data
  }
  writeLocal(STORAGE_KEYS.SETTINGS, next)
  return next
}

// --- PRODUCTS ---
export async function fetchProducts() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) return data
  }
  const saved = readLocal(STORAGE_KEYS.PRODUCTS, null)
  if (!saved) {
    writeLocal(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
    return INITIAL_PRODUCTS
  }
  return saved
}

export async function createProduct(product) {
  const payload = {
    name: product.name.trim(),
    category: product.category || 'အကြော်/အသုပ်',
    price: Number(product.price) || 0,
    description: product.description?.trim() || '',
    image_url: product.image_url?.trim() || '🍪',
    in_stock: product.in_stock ?? true,
  }

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('products')
      .insert(payload)
      .select()
      .single()
    if (!error && data) return data
  }

  const list = await fetchProducts()
  const newItem = {
    ...payload,
    id: `p_${Date.now()}`,
    created_at: new Date().toISOString(),
  }
  writeLocal(STORAGE_KEYS.PRODUCTS, [newItem, ...list])
  return newItem
}

export async function updateProduct(id, updates) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (!error && data) return data
  }

  const list = await fetchProducts()
  const next = list.map((p) => (p.id === id ? { ...p, ...updates } : p))
  writeLocal(STORAGE_KEYS.PRODUCTS, next)
  return next.find((p) => p.id === id)
}

export async function deleteProduct(id) {
  if (isSupabaseConfigured) {
    await supabase.from('products').delete().eq('id', id)
    return
  }
  const list = await fetchProducts()
  writeLocal(
    STORAGE_KEYS.PRODUCTS,
    list.filter((p) => p.id !== id)
  )
}

// --- ORDERS ---
export async function fetchOrders() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) return data
  }
  return readLocal(STORAGE_KEYS.ORDERS, [])
}

export async function createOrder(orderData, settings) {
  const orderCode =
    orderData.order_code || `SGW-${Math.floor(1000 + Math.random() * 9000)}`
  const payload = {
    order_code: orderCode,
    customer_name: orderData.customer_name.trim(),
    customer_phone: orderData.customer_phone.trim(),
    location: orderData.location.trim(),
    payment_method: orderData.payment_method || 'COD',
    note: orderData.note?.trim() || '',
    items: orderData.items,
    total_price: Number(orderData.total_price) || 0,
    status: 'pending',
  }

  let created = {
    ...payload,
    id: `ord_${Date.now()}`,
    created_at: new Date().toISOString(),
  }

  if (isSupabaseConfigured) {
    // Idempotency: if this exact checkout attempt already succeeded on server, return it instead of duplicating
    const { data: existing } = await supabase
      .from('orders')
      .select('*')
      .eq('order_code', orderCode)
      .maybeSingle()
    if (existing) {
      saveMyOrderCode(existing.order_code)
      return existing
    }

    const { data, error } = await supabase
      .from('orders')
      .insert(payload)
      .select()
      .single()
    if (error) throw error
    if (data) created = data
  } else {
    const list = await fetchOrders()
    const existing = list.find((o) => o.order_code === orderCode)
    if (existing) {
      saveMyOrderCode(existing.order_code)
      return existing
    }
    writeLocal(STORAGE_KEYS.ORDERS, [created, ...list])
  }

  saveMyOrderCode(created.order_code)

  // Optional Telegram Notification
  if (settings?.telegram_bot_token && settings?.telegram_chat_id) {
    sendTelegramNotification(created, settings).catch(() => {})
  }

  return created
}

export async function updateOrderStatus(id, status) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select()
      .single()
    if (!error && data) return data
  }
  const list = await fetchOrders()
  const next = list.map((o) => (o.id === id ? { ...o, status } : o))
  writeLocal(STORAGE_KEYS.ORDERS, next)
  return next.find((o) => o.id === id)
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

async function sendTelegramNotification(order, settings) {
  const lines = order.items
    .map(
      (item) =>
        `• ${escapeHtml(item.name)} × ${item.qty} (${formatMMK(item.price * item.qty)})`
    )
    .join('\n')
  const text =
    `🌼 <b>အော်ဒါအသစ်ဝင်ပါပြီ!</b> (${escapeHtml(order.order_code)})\n` +
    `👤 ${escapeHtml(order.customer_name)} (${escapeHtml(order.customer_phone)})\n` +
    `📍 ${escapeHtml(order.location)}\n` +
    `💳 ${escapeHtml(order.payment_method)}\n\n` +
    `${lines}\n\n` +
    `💰 စုစုပေါင်း: <b>${formatMMK(order.total_price)}</b>` +
    (order.note ? `\n📝 မှတ်ချက်: ${escapeHtml(order.note)}` : '')

  await fetch(
    `https://api.telegram.org/bot${settings.telegram_bot_token.trim()}/sendMessage`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: settings.telegram_chat_id.trim(),
        text,
        parse_mode: 'HTML',
      }),
    }
  )
}

// --- REALTIME SUBSCRIPTION ---
export function subscribeAll(onChange) {
  if (isSupabaseConfigured) {
    const channel = supabase
      .channel('sgw-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => onChange()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => onChange()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shop_settings' },
        () => onChange()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const handler = () => onChange()
  window.addEventListener('storage', handler)
  window.addEventListener('sgw-local-update', handler)
  return () => {
    window.removeEventListener('storage', handler)
    window.removeEventListener('sgw-local-update', handler)
  }
}
