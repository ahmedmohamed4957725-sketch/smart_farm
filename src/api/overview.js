import { overviewMock } from '../mocks/data.js'
// import client from './client.js'

// دلوقتي بترجّع بيانات وهمية. لما الباك إند يجهز:  return (await client.get('/overview')).data
export async function getOverview() {
  await new Promise((r) => setTimeout(r, 400))
  return overviewMock
}
