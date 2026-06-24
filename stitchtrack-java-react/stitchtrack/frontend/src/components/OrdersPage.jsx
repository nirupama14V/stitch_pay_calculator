import React, { useEffect, useState } from 'react'
import { OrdersAPI } from '../api/client.js'

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('ALL') // ALL, INCOMPLETE, COMPLETE, TODAY
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingPayment, setEditingPayment] = useState(null)
  const [paymentValue, setPaymentValue] = useState('')

  const load = () => {
    setLoading(true)
    const params = {}
    if (filter === 'TODAY') params.todaysDeliveries = true
    else if (filter !== 'ALL') params.status = filter
    if (search.trim()) params.search = search.trim()

    OrdersAPI.list(params)
      .then(data => setOrders(data.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))))
      .catch(() => setError('Could not load orders. Is the backend running?'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [filter])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    load()
  }

  const toggleStatus = async (order) => {
    const newStatus = order.status === 'COMPLETE' ? 'INCOMPLETE' : 'COMPLETE'
    await OrdersAPI.updateStatus(order.id, newStatus)
    load()
  }

  const handleCompleteAndSettle = async (order) => {
    if (!confirm(`Mark order #${order.id} complete and record full payment of ₹${order.remainingBalance.toFixed(2)}?`)) return
    await OrdersAPI.complete(order.id)
    load()
  }

  const savePayment = async (order) => {
    await OrdersAPI.updatePayment(order.id, parseFloat(paymentValue) || 0)
    setEditingPayment(null)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1>All Orders</h1>
        <p>Track status, search customers, and settle payments.</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="toolbar">
        <div style={{ display: 'flex', gap: 8 }}>
          {[['ALL', 'All'], ['INCOMPLETE', 'Incomplete'], ['COMPLETE', 'Complete'], ['TODAY', "Today's Deliveries"]].map(([val, label]) => (
            <button key={val} className={filter === val ? 'btn btn-primary' : 'btn btn-ghost'} onClick={() => setFilter(val)}>{label}</button>
          ))}
        </div>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 8 }}>
          <input className="search-input" placeholder="Search name or phone…" value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn btn-ghost" type="submit">Search</button>
        </form>
      </div>

      <div className="card">
        {loading ? (
          <p style={{ color: 'var(--thread-grey)' }}>Loading…</p>
        ) : orders.length === 0 ? (
          <div className="empty-state">No orders match this view.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th><th>Customer</th><th>Items</th><th>Delivery</th>
                <th>Total</th><th>Advance</th><th>Remaining</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td className="mono">{o.id}</td>
                  <td>{o.customer.name}<br /><span style={{ fontSize: 12, color: 'var(--thread-grey)' }}>{o.customer.phone}</span></td>
                  <td>{o.items.map(i => i.garment.name).join(', ')}</td>
                  <td>{o.deliveryDate}</td>
                  <td className="mono">₹{o.totalAmount.toFixed(2)}</td>
                  <td className="mono">
                    {editingPayment === o.id ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input type="number" step="0.01" style={{ width: 90 }} value={paymentValue} onChange={e => setPaymentValue(e.target.value)} />
                        <button className="btn btn-primary" style={{ padding: '6px 10px' }} onClick={() => savePayment(o)}>Save</button>
                      </div>
                    ) : (
                      <span style={{ cursor: 'pointer', borderBottom: '1px dashed var(--thread-grey)' }}
                            onClick={() => { setEditingPayment(o.id); setPaymentValue(String(o.advancePaid)) }}>
                        ₹{o.advancePaid.toFixed(2)}
                      </span>
                    )}
                  </td>
                  <td className="mono">₹{o.remainingBalance.toFixed(2)}</td>
                  <td>
                    <span className={`pill ${o.status === 'COMPLETE' ? 'complete' : 'incomplete'}`}>
                      {o.status === 'COMPLETE' ? 'Complete' : 'Incomplete'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {o.status === 'INCOMPLETE' ? (
                        <button className="btn btn-accent" style={{ padding: '6px 10px', fontSize: 12.5 }} onClick={() => handleCompleteAndSettle(o)}>
                          Complete &amp; settle
                        </button>
                      ) : (
                        <button className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: 12.5 }} onClick={() => toggleStatus(o)}>
                          Reopen
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
