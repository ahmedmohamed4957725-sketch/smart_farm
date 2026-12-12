import { useEffect, useMemo, useState } from 'react'
import { getAlerts, resolveAlert } from '../api/alerts.js'
import DataTable from '../components/DataTable.jsx'
import SearchInput from '../components/SearchInput.jsx'
import SelectFilter from '../components/SelectFilter.jsx'
import Tabs from '../components/Tabs.jsx'
import Pagination from '../components/Pagination.jsx'
import '../components/ui.css'
import '../pages/farm.css' // .tabs
import './alerts.css'

const PAGE_SIZE = 8
const TYPES = ['All Types', 'Disease', 'Irrigation', 'Device']
const TABS = ['Active', 'Resolved', 'All']
const TYPE_COLORS = { Disease: '#f5a623', Irrigation: '#1e9e57', Device: '#3b82f6' }

export default function Alerts() {
  const [alerts, setAlerts] = useState(null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [type, setType] = useState(TYPES[0])
  const [tab, setTab] = useState(TABS[0])
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => { getAlerts().then(setAlerts).catch(() => setError(true)) }, [])

  const activeByType = useMemo(() => {
    const counts = { Disease: 0, Irrigation: 0, Device: 0 }
    ;(alerts ?? []).forEach((a) => { if (a.status === 'Active') counts[a.type] += 1 })
    return counts
  }, [alerts])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (alerts ?? []).filter((a) =>
      (tab === 'All' || a.status === tab) &&
      (type === TYPES[0] || a.type === type) &&
      `${a.farm} ${a.message}`.toLowerCase().includes(q))
  }, [alerts, query, type, tab])

  const resolve = async (a) => {
    setBusy(a.id); setActionError('')
    try {
      await resolveAlert(a.id)
      setAlerts((list) => list.map((x) => (x.id === a.id ? { ...x, status: 'Resolved' } : x)))
    } catch {
      setActionError("Couldn't resolve that alert. Try again.")
    } finally { setBusy(null) }
  }

  const columns = [
    { key: 'type', header: 'Type', render: (a) => <span className="badge"><i style={{ background: TYPE_COLORS[a.type] }} />{a.type}</span> },
    { key: 'farm', header: 'Farm' },
    { key: 'message', header: 'Message' },
    { key: 'time', header: 'Time' },
    { key: 'status', header: 'Status', render: (a) => <span className={`pill ${a.status === 'Active' ? 'pill-bad' : 'pill-ok'}`}>{a.status}</span> },
    {
      key: 'action', header: 'Action',
      render: (a) => a.status === 'Active'
        ? <button className="btn-outline" disabled={busy === a.id} onClick={() => resolve(a)}>Resolve</button>
        : '–',
    },
  ]

  if (error) return <div className="card state">Couldn't load alerts. Check your connection and refresh.</div>
  if (!alerts) return <div className="card state">Loading alerts…</div>

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const change = (setter) => (v) => { setter(v); setPage(1) }

  return (
    <section className="card">
      <div className="chips">
        {Object.entries(activeByType).map(([name, n]) => (
          <span className="chip" key={name}><i style={{ background: TYPE_COLORS[name] }} />{name} <b>{n}</b></span>
        ))}
      </div>
      <div className="toolbar">
        <SearchInput value={query} onChange={change(setQuery)} placeholder="Search by farm or message" />
        <SelectFilter label="Filter by type" value={type} onChange={change(setType)} options={TYPES} />
      </div>
      <Tabs tabs={TABS} active={tab} onChange={change(setTab)} />
      <div className="tab-body">
        <DataTable columns={columns} rows={visible} empty={tab === 'Active' ? 'No active alerts. Everything looks good.' : 'No alerts match these filters.'} />
        {actionError && <div className="error" role="alert" style={{ marginTop: 10 }}>{actionError}</div>}
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </section>
  )
}
