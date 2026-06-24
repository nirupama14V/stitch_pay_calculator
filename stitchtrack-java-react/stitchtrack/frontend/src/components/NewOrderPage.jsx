import React, { useEffect, useState } from 'react'
import { GarmentsAPI, OrdersAPI, CustomersAPI } from '../api/client.js'

const TOP_FIELDS = [
  ['bust', 'Bust'], ['shoulder', 'Shoulder'], ['sleeveLength', 'Sleeve Length'],
  ['neck', 'Neck'], ['armhole', 'Armhole'],
]
const BOTTOM_FIELDS = [
  ['waist', 'Waist'], ['hip', 'Hip'], ['length', 'Length'],
]

function blankItem() {
  return { garmentId: '', notes: '', measurements: {} }
}

export default function NewOrderPage() {
  const [garments, setGarments] = useState([])
  const [customerMode, setCustomerMode] = useState('new') // 'new' or 'existing'
  const [customerSearch, setCustomerSearch] = useState('')
  const [customerResults, setCustomerResults] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [advancePaid, setAdvancePaid] = useState('0')
  const [items, setItems] = useState([blankItem()])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    GarmentsAPI.list().then(setGarments).catch(() => setError('Could not load garments. Add some on the Garment Prices page first.'))
  }, [])

  useEffect(() => {
    if (customerMode === 'existing' && customerSearch.trim()) {
      CustomersAPI.list(customerSearch.trim()).then(setCustomerResults).catch(() => {})
    } else {
      setCustomerResults([])
    }
  }, [customerSearch, customerMode])

  const garmentById = (id) => garments.find(g => String(g.id) === String(id))

  const updateItem = (idx, patch) => {
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, ...patch } : it))
  }

  const updateMeasurement = (idx, field, value) => {
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, measurements: { ...it.measurements, [field]: value } } : it))
  }

  const addItem = () => setItems(prev => [...prev, blankItem()])
  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx))

  const total = items.reduce((sum, it) => {
    const g = garmentById(it.garmentId)
    return sum + (g ? g.price : 0)
  }, 0)
  const remaining = Math.max(total - (parseFloat(advancePaid) || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (customerMode === 'new' && (!customerName.trim() || !customerPhone.trim())) {
      setError('Enter customer name and phone number.')
      return
    }
    if (customerMode === 'existing' && !selectedCustomer) {
      setError('Search and select an existing customer.')
      return
    }
    if (!deliveryDate) {
      setError('Choose a delivery date.')
      return
    }
    if (items.some(it => !it.garmentId)) {
      setError('Select a garment for every item.')
      return
    }

    const payload = {
      deliveryDate,
      advancePaid: parseFloat(advancePaid) || 0,
      items: items.map(it => ({ garmentId: parseInt(it.garmentId), notes: it.notes, ...it.measurements })),
    }
    if (customerMode === 'existing') {
      payload.customerId = selectedCustomer.id
    } else {
      payload.customerName = customerName.trim()
      payload.customerPhone = customerPhone.trim()
      payload.customerAddress = customerAddress.trim()
    }

    setSubmitting(true)
    try {
      const order = await OrdersAPI.create(payload)
      setSuccess(`Order #${order.id} created for ${order.customer.name}. Total ₹${order.totalAmount.toFixed(2)}, remaining ₹${order.remainingBalance.toFixed(2)}.`)
      setItems([blankItem()])
      setAdvancePaid('0')
      setDeliveryDate('')
      setCustomerName(''); setCustomerPhone(''); setCustomerAddress('')
      setSelectedCustomer(null); setCustomerSearch('')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create order.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>New Order</h1>
        <p>Enter customer details, pick garments, and record measurements and advance payment.</p>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {success && <div className="error-banner" style={{ background: 'rgba(14,83,88,0.08)', color: 'var(--teal-deep)', border: '1px solid rgba(14,83,88,0.25)' }}>{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="section-title">Customer</div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
            <button type="button" className={customerMode === 'new' ? 'btn btn-primary' : 'btn btn-ghost'} onClick={() => setCustomerMode('new')}>New customer</button>
            <button type="button" className={customerMode === 'existing' ? 'btn btn-primary' : 'btn btn-ghost'} onClick={() => setCustomerMode('existing')}>Existing customer</button>
          </div>

          {customerMode === 'new' ? (
            <div className="field-row">
              <div className="field">
                <label>Name</label>
                <input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Neha Sharma" />
              </div>
              <div className="field">
                <label>Phone</label>
                <input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="98765 43210" />
              </div>
              <div className="field">
                <label>Address (optional)</label>
                <input value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} placeholder="Street, City" />
              </div>
            </div>
          ) : (
            <div className="field">
              <label>Search by name or phone</label>
              <input className="search-input" value={customerSearch} onChange={e => { setCustomerSearch(e.target.value); setSelectedCustomer(null) }} placeholder="Type to search…" />
              {customerResults.length > 0 && !selectedCustomer && (
                <div className="card" style={{ marginTop: 8, padding: 8 }}>
                  {customerResults.map(c => (
                    <div key={c.id} style={{ padding: '8px 10px', cursor: 'pointer', borderRadius: 6 }}
                         onClick={() => { setSelectedCustomer(c); setCustomerSearch(`${c.name} — ${c.phone}`) }}
                         onMouseDown={e => e.preventDefault()}>
                      {c.name} — {c.phone}
                    </div>
                  ))}
                </div>
              )}
              {selectedCustomer && <p style={{ fontSize: 13, color: 'var(--teal-deep)', marginTop: 6 }}>Selected: {selectedCustomer.name} ({selectedCustomer.phone})</p>}
            </div>
          )}

          <div className="field" style={{ maxWidth: 240, marginTop: 10 }}>
            <label>Delivery date</label>
            <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
          </div>
        </div>

        <div className="section-title">Garments &amp; Measurements</div>
        {items.map((item, idx) => {
          const garment = garmentById(item.garmentId)
          const fields = garment?.garmentType === 'BOTTOM' ? BOTTOM_FIELDS : TOP_FIELDS
          return (
            <div className="item-card" key={idx}>
              {items.length > 1 && (
                <button type="button" className="btn btn-danger item-card-remove" onClick={() => removeItem(idx)}>Remove</button>
              )}
              <div className="field-row">
                <div className="field">
                  <label>Garment</label>
                  <select value={item.garmentId} onChange={e => updateItem(idx, { garmentId: e.target.value, measurements: {} })}>
                    <option value="">Select garment…</option>
                    {garments.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Price</label>
                  <input className="mono" disabled value={garment ? `₹${garment.price.toFixed(2)}` : '—'} />
                </div>
              </div>

              {garment && (
                <div className="field-row" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
                  {fields.map(([key, label]) => (
                    <div className="field" key={key}>
                      <label>{label} (in)</label>
                      <input type="number" step="0.1" value={item.measurements[key] || ''}
                             onChange={e => updateMeasurement(idx, key, e.target.value)} />
                    </div>
                  ))}
                </div>
              )}

              <div className="field">
                <label>Notes (optional)</label>
                <input value={item.notes} onChange={e => updateItem(idx, { notes: e.target.value })} placeholder="Sleeve style, embroidery preference, etc." />
              </div>
            </div>
          )
        })}

        <button type="button" className="btn btn-ghost" onClick={addItem} style={{ marginBottom: 22 }}>+ Add another garment</button>

        <div className="card grid grid-2" style={{ alignItems: 'center' }}>
          <div className="field" style={{ maxWidth: 220, marginBottom: 0 }}>
            <label>Advance paid (₹)</label>
            <input type="number" step="0.01" value={advancePaid} onChange={e => setAdvancePaid(e.target.value)} />
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="stat-label">Order total</div>
            <div className="stat-value">₹{total.toFixed(2)}</div>
            <div className="stat-label" style={{ marginTop: 8 }}>Remaining balance</div>
            <div className="stat-value" style={{ color: 'var(--rose)' }}>₹{remaining.toFixed(2)}</div>
          </div>
        </div>

        <button className="btn btn-accent" type="submit" disabled={submitting} style={{ marginTop: 20 }}>
          {submitting ? 'Creating order…' : 'Create Order'}
        </button>
      </form>
    </div>
  )
}
