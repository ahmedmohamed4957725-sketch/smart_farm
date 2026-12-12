import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Navbar from './Navbar.jsx'

export default function MainLayout() {
  const [open, setOpen] = useState(() => window.innerWidth > 900)
  return (
    <div className={`app ${open ? 'open' : ''}`}>
      <Sidebar />
      <div className="main">
        <Navbar onToggle={() => setOpen((o) => !o)} />
        <main className="content"><Outlet /></main>
      </div>
    </div>
  )
}
