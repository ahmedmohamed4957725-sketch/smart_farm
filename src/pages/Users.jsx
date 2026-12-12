import { useEffect, useMemo, useState } from 'react'
import { getUsers, setUserStatus } from '../api/users.js'
import DataTable from '../components/DataTable.jsx'
import SearchInput from '../components/SearchInput.jsx'
import SelectFilter from '../components/SelectFilter.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Pagination from '../components/Pagination.jsx'
import '../components/ui.css'
import './users.css'

const PAGE_SIZE = 6
const STATUSES = ['All Status', 'Active', 'Inactive']

export default function Users() {
  const [users, setUsers] = useState(null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(STATUSES[0])
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => { getUsers().then(setUsers).catch(() => setError(true)) }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (users ?? []).filter((u) =>
      (status === STATUSES[0] || u.status === status) && `${u.name} ${u.email}`.toLowerCase().includes(q))
  }, [users, query, status])

  const toggleStatus = async (u) => {
    const next = u.status === 'Active' ? 'Inactive' : 'Active'
    setBusy(u.id); setActionError('')
    try {
      await setUserStatus(u.id, next)
      setUsers((list) => list.map((x) => (x.id === u.id ? { ...x, status: next } : x)))
    } catch {
      setActionError(`Couldn't update ${u.name}. Try again.`)
    } finally { setBusy(null) }
  }

  const columns = [
    {
      key: 'name', header: 'User',
      render: (u) => (
        <div className="user-cell">
          <div className="avatar">{u.name[0]}</div>
          <div><span className="cell-strong">{u.name}</span><small>{u.email}</small></div>
        </div>
      ),
    },
    { key: 'farms', header: 'Farms' },
    { key: 'status', header: 'Status', render: (u) => <StatusBadge status={u.status} /> },
    { key: 'lastActive', header: 'Last Active' },
    {
      key: 'action', header: 'Action',
      render: (u) => (
        <button className={`btn-link ${u.status === 'Active' ? 'danger' : ''}`} disabled={busy === u.id} onClick={() => toggleStatus(u)}>
          {u.status === 'Active' ? 'Deactivate' : 'Activate'}
        </button>
      ),
    },
  ]

  if (error) return <div className="card state">Couldn't load users. Check your connection and refresh.</div>
  if (!users) return <div className="card state">Loading users…</div>

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const change = (setter) => (v) => { setter(v); setPage(1) }

  return (
    <section className="card">
      <div className="toolbar">
        <SearchInput value={query} onChange={change(setQuery)} placeholder="Search by name or email" />
        <SelectFilter label="Filter by status" value={status} onChange={change(setStatus)} options={STATUSES} />
      </div>
      <DataTable columns={columns} rows={visible} empty="No users match your search." />
      {actionError && <div className="error" role="alert" style={{ marginTop: 10 }}>{actionError}</div>}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </section>
  )
}
