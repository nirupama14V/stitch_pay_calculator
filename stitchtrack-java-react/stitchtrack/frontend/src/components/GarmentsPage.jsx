import React, { useEffect, useState } from 'react'
import { GarmentsAPI } from '../api/client.js'

export default function GarmentsPage() {
  const [garments, setGarments] = useState([])
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [type, setType] = useState('TOP')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    GarmentsAPI.list().then(setGarments).catch(() => setError('Could not load garments. Is the backend running?')).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim() || !price) {
      setError('Enter a garment name and price.')
      return
    }
    try {
      await GarmentsAPI.create({ name: name.trim(), price: parseFloat(price), garmentType: type })
      setName('')
      setPrice('')
      setType('TOP')
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add garment.')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Remove this garment? Existing orders keep their recorded price.')) return
    await GarmentsAPI.remove(id)
    load()
  }

  return (
    <div>
      <div className="page-header">
        <h1>Garment Prices</h1>
        <p>Set a price once — it auto-fills every time this garment is added to an order.</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="section-title">Add a garment</div>
          <form onSubmit={handleAdd}>
            <div className="field">
              <label>Garment name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Kurti" />
            </div>
            <div className="field">
              <label>Price (₹)</label>
              <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} placeholder="450" />
            </div>
            <div className="field">
              <label>Measurement type</label>
              <select value={type} onChange={e => setType(e.target.value)}>
                <option value="TOP">Top wear (bust, shoulder, sleeve…)</option>
                <option value="BOTTOM">Bottom wear (waist, hip, length…)</option>
              </select>
            </div>
            <button className="btn btn-primary" type="submit">Add Garment</button>
          </form>
        </div>

        <div className="card">
          <div className="section-title">Current price list</div>
          {loading ? (
            <p style={{ color: 'var(--thread-grey)' }}>Loading…</p>
          ) : garments.length === 0 ? (
            <div className="empty-state">No garments yet. Add your first one on the left.</div>
          ) : (
            <table>
              <thead>
                <tr><th>Name</th><th>Type</th><th>Price</th><th></th></tr>
              </thead>
              <tbody>
                {garments.map(g => (
                  <tr key={g.id}>
                    <td>{g.name}</td>
                    <td>{g.garmentType === 'BOTTOM' ? 'Bottom wear' : 'Top wear'}</td>
                    <td className="mono">₹{g.price.toFixed(2)}</td>
                    <td>
                      <button className="btn btn-danger" onClick={() => handleDelete(g.id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
