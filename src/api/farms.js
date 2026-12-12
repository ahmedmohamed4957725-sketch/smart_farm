import { farmsMock } from '../mocks/farms.js'
import { buildFarmDetails } from '../mocks/farmDetails.js'
// import client from './client.js'

// لما الباك إند يجهز:  return (await client.get('/farms')).data
export async function getFarms() {
  await new Promise((r) => setTimeout(r, 300))
  return farmsMock
}

// لما الباك إند يجهز:  return (await client.get(`/farms/${id}`)).data
export async function getFarm(id) {
  await new Promise((r) => setTimeout(r, 300))
  const farm = farmsMock.find((f) => f.id === Number(id))
  return farm ? buildFarmDetails(farm) : null
}
