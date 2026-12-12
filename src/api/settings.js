import { settingsMock } from '../mocks/settings.js'
// import client from './client.js'

// لما الباك إند يجهز:  return (await client.get('/settings')).data
export async function getSettings() {
  await new Promise((r) => setTimeout(r, 300))
  return structuredClone(settingsMock)
}

// section: 'profile' | 'thresholds' | 'notifications'
// لما الباك إند يجهز:  await client.put(`/settings/${section}`, values)
export async function saveSettings(section, values) {
  await new Promise((r) => setTimeout(r, 400))
  settingsMock[section] = { ...values }
  return values
}

// لما الباك إند يجهز:  await client.post('/auth/change-password', { currentPassword, newPassword })
export async function changePassword() {
  await new Promise((r) => setTimeout(r, 500))
  return true
}
