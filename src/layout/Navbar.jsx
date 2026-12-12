import { useLocation } from 'react-router-dom'
import { Menu, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { navItems } from './Sidebar.jsx'

export default function Navbar({ onToggle }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const title = navItems.find((i) => i.to === pathname || (i.to !== '/' && pathname.startsWith(i.to + '/')))?.label ?? 'Smart Farm'
  return (
    <header className="navbar">
      <button className="icon-btn" onClick={onToggle} aria-label="Toggle menu"><Menu size={20} /></button>
      <h1>{title}</h1>
      <button className="icon-btn" aria-label="Notifications"><Bell size={20} /><span className="dot">3</span></button>
      <div className="user">
        <div className="avatar">{user?.name?.[0] ?? 'A'}</div>
        <div>{user?.name}<small>{user?.role}</small></div>
      </div>
    </header>
  )
}
