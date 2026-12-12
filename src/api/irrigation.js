import { recommendationsMock, pumpsMock } from '../mocks/irrigation.js'
// import client from './client.js'

// لما الباك إند يجهز:  return (await client.get('/irrigation/recommendations')).data
export async function getRecommendations() {
  await new Promise((r) => setTimeout(r, 300))
  return recommendationsMock
}

// لما الباك إند يجهز:  return (await client.get('/irrigation/pumps')).data
export async function getPumps() {
  await new Promise((r) => setTimeout(r, 300))
  return pumpsMock.map((p) => ({ ...p }))
}

// الأمر بيروح للباك إند ← MQTT ← ESP32 ← الريلاي ← الطلمبة
// لما الباك إند يجهز:  return (await client.post(`/irrigation/pumps/${id}`, { on })).data
export async function setPump(id, on) {
  await new Promise((r) => setTimeout(r, 500))
  const pump = pumpsMock.find((p) => p.id === id)
  pump.on = on
  return { id, on }
}
