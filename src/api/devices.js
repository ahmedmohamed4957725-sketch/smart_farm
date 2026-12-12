import { devicesMock } from '../mocks/devices.js'
// import client from './client.js'

// لما الباك إند يجهز:  return (await client.get('/devices')).data
export async function getDevices() {
  await new Promise((r) => setTimeout(r, 300))
  return devicesMock
}
