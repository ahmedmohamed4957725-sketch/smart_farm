import { alertsMock } from '../mocks/alerts.js'
// import client from './client.js'

// لما الباك إند يجهز:  return (await client.get('/alerts')).data
export async function getAlerts() {
  await new Promise((r) => setTimeout(r, 300))
  return alertsMock.map((a) => ({ ...a }))
}

// لما الباك إند يجهز:  await client.patch(`/alerts/${id}/resolve`)
export async function resolveAlert(id) {
  await new Promise((r) => setTimeout(r, 400))
  alertsMock.find((a) => a.id === id).status = 'Resolved'
  return { id, status: 'Resolved' }
}
