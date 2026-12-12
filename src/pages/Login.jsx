import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { Leaf } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (user) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    try { await login(email, password); navigate('/') }
    catch (err) { setError(err.message) }
  }

  return (
    <div className="login">
      <form onSubmit={submit}>
        <div className="brand"><Leaf size={26} /> Smart Farm System</div>
        <p>Sign in to manage your farms.</p>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="btn" type="submit">Sign in</button>
      </form>
    </div>
  )
}
