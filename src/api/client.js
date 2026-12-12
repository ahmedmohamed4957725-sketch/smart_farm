import axios from 'axios'

// غيّر الـ baseURL لرابط الباك إند الحقيقي لما يجهز
const client = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api' })

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default client
