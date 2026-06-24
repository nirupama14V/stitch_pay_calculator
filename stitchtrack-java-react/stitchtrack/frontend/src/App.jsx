import React from 'react'
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom'
import DashboardPage from './components/DashboardPage.jsx'
import GarmentsPage from './components/GarmentsPage.jsx'
import NewOrderPage from './components/NewOrderPage.jsx'
import OrdersPage from './components/OrdersPage.jsx'

function Sidebar() {
  const items = [
    { to: '/', label: 'Dashboard', tick: '01' },
    { to: '/garments', label: 'Garment Prices', tick: '02' },
    { to: '/new-order', label: 'New Order', tick: '03' },
    { to: '/orders', label: 'All Orders', tick: '04' },
  ]
  return (
    <aside className="sidebar">
      <div className="brand">Stitch<span>Track</span></div>
      {items.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
        >
          <span className="nav-tick">{item.tick}</span>
          {item.label}
        </NavLink>
      ))}
    </aside>
  )
}

export default function App() {
  return (
    <HashRouter>
      <div className="app-shell">
        <Sidebar />
        <main className="main">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/garments" element={<GarmentsPage />} />
            <Route path="/new-order" element={<NewOrderPage />} />
            <Route path="/orders" element={<OrdersPage />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  )
}
