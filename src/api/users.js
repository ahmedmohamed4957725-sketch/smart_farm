import { usersMock } from '../mocks/users.js'
// import client from './client.js'

// لما الباك إند يجهز:  return (await client.get('/users')).data
export async function getUsers() {
  await new Promise((r) => setTimeout(r, 300))
  return usersMock.map((u) => ({ ...u }))
}

// لما الباك إند يجهز:  await client.patch(`/users/${id}`, { status })
export async function setUserStatus(id, status) {
  await new Promise((r) => setTimeout(r, 400))
  usersMock.find((u) => u.id === id).status = status
  return { id, status }
}
