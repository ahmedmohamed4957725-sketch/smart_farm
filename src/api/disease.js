import { detectionsMock } from '../mocks/disease.js'
// import client from './client.js'

// لما الباك إند يجهز:  return (await client.get('/disease/detections')).data
export async function getDetections() {
  await new Promise((r) => setTimeout(r, 300))
  return detectionsMock
}
