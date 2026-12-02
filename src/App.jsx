import React, { useCallback, useEffect, useState } from 'react'
import {
  DEFAULT_SETTINGS,
  fetchOrders,
  fetchProducts,
  fetchSettings,
  subscribeAll,
} from './lib/store'
import { CustomerShop } from './components/CustomerShop'
import { AdminDashboard } from './components/AdminDashboard'

export default function App() {
  const [route, setRoute] = useState(() =>
    window.location.pathname.startsWith('/admin') ? 'admin' : 'customer'
  )
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  const loadAll = useCallback(async () => {
    const [p, o, s] = await Promise.all([
      fetchProducts(),
      fetchOrders(),
      fetchSettings(),
    ])
    setProducts(p)
    setOrders(o)
    setSettings(s)
    if (s?.shop_name) {
      document.title = `${s.shop_name} — Campus Snack Shop`
    }
  }, [])

  useEffect(() => {
    loadAll()
    const unsubscribe = subscribeAll(loadAll)
    const onPopState = () => {
      setRoute(
        window.location.pathname.startsWith('/admin') ? 'admin' : 'customer'
      )
    }
    window.addEventListener('popstate', onPopState)
    return () => {
      unsubscribe()
      window.removeEventListener('popstate', onPopState)
    }
  }, [loadAll])

  const navigate = (nextRoute) => {
    const path = nextRoute === 'admin' ? '/admin' : '/'
    window.history.pushState({}, '', path)
    setRoute(nextRoute)
  }

  if (route === 'admin') {
    return (
      <AdminDashboard
        products={products}
        orders={orders}
        settings={settings}
        onRefresh={loadAll}
        onGoCustomer={() => navigate('customer')}
      />
    )
  }

  return (
    <CustomerShop
      products={products}
      orders={orders}
      settings={settings}
      onOrderCreated={loadAll}
      onGoAdmin={() => navigate('admin')}
    />
  )
}
