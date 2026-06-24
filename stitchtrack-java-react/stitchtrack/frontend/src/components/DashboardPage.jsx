import React, { useEffect, useState } from 'react'
import { DashboardAPI } from '../api/client.js'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    DashboardAPI.summary().then(setSummary).catch(() => setError('Could not load dashboard. Is the backend running?'))
  }, [])

  if (error) return (
    <div>
      <div className="page-header"><h1>Dashboard</h1></div>
      <div className="error-banner">{error}</div>
    </div>
  )

  if (!summary) return (
    <div>
      <div className="page-header"><h1>Dashboard</h1></div>
      <p style={{ color: 'var(--thread-grey)' }}>Loading…</p>
    </div>
  )

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your tailoring business.</p>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{summary.totalOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value">{summary.completedOrders}</div>
        </div>
        <div className="stat-card warn">
          <div className="stat-label">Incomplete</div>
          <div className="stat-value">{summary.incompleteOrders}</div>
        </div>
        <div className="stat-card alt">
          <div className="stat-label">Today's Deliveries</div>
          <div className="stat-value">{summary.todaysDeliveries}</div>
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 28 }}>
        <div className="stat-card" style={{ gridColumn: 'span 1' }}>
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">₹{summary.totalRevenue.toFixed(0)}</div>
        </div>
        <div className="stat-card alt">
          <div className="stat-label">Advance Received</div>
          <div className="stat-value">₹{summary.totalAdvanceReceived.toFixed(0)}</div>
        </div>
        <div className="stat-card warn">
          <div className="stat-label">Pending Payments</div>
          <div className="stat-value">₹{summary.pendingPayments.toFixed(0)}</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="section-title">Weekly Orders &amp; Revenue</div>
          {summary.weeklyOrders.length === 0 ? (
            <p style={{ color: 'var(--thread-grey)', fontSize: 13 }}>No orders yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={summary.weeklyOrders}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DED2" />
                <XAxis dataKey="weekLabel" tick={{ fontSize: 12, fontFamily: 'JetBrains Mono' }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="orderCount" fill="#0E5358" radius={[4, 4, 0, 0]} name="Orders" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div className="section-title">Top Garments Ordered</div>
          {summary.topGarments.length === 0 ? (
            <p style={{ color: 'var(--thread-grey)', fontSize: 13 }}>No orders yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={summary.topGarments} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DED2" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12.5 }} width={90} />
                <Tooltip />
                <Bar dataKey="count" fill="#E69A2E" radius={[0, 4, 4, 0]} name="Orders" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}
