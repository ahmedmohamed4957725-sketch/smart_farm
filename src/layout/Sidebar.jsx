import { NavLink } from 'react-router-dom'
import { Leaf, LayoutDashboard, Sprout, Bug, Droplets, Bell, Cpu, Users, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/farms', label: 'Farms', icon: Sprout },
  { to: '/disease', label: 'Disease Analytics', icon: Bug },
  { to: '/irrigation', label: 'Irrigation Analytics', icon: Droplets },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/devices', label: 'Devices', icon: Cpu },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const { logout } = useAuth()
  return (
    <aside className="sidebar">
      <div className="brand"><Leaf size={24} /> Smart Farm System</div>
      <nav className="nav">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
      <button className="logout" onClick={logout}><LogOut size={18} /> Logout</button>
    </aside>
  )
}
