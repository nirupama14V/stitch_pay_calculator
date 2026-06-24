import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
})

export const GarmentsAPI = {
  list: () => client.get('/garments').then(r => r.data),
  create: (data) => client.post('/garments', data).then(r => r.data),
  update: (id, data) => client.put(`/garments/${id}`, data).then(r => r.data),
  remove: (id) => client.delete(`/garments/${id}`),
}

export const OrdersAPI = {
  list: (params) => client.get('/orders', { params }).then(r => r.data),
  get: (id) => client.get(`/orders/${id}`).then(r => r.data),
  create: (data) => client.post('/orders', data).then(r => r.data),
  updatePayment: (id, advancePaid) => client.patch(`/orders/${id}/payment`, { advancePaid }).then(r => r.data),
  updateStatus: (id, status) => client.patch(`/orders/${id}/status`, { status }).then(r => r.data),
  complete: (id) => client.patch(`/orders/${id}/complete`).then(r => r.data),
  remove: (id) => client.delete(`/orders/${id}`),
}

export const CustomersAPI = {
  list: (search) => client.get('/customers', { params: { search } }).then(r => r.data),
}

export const DashboardAPI = {
  summary: () => client.get('/dashboard').then(r => r.data),
}

export default client
