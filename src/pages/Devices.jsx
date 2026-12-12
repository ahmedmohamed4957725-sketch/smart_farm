import { useEffect, useMemo, useState } from 'react'
import { getDevices } from '../api/devices.js'
import DataTable from '../components/DataTable.jsx'
import SearchInput from '../components/SearchInput.jsx'
import SelectFilter from '../components/SelectFilter.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Pagination from '../components/Pagination.jsx'
import '../components/ui.css'

const PAGE_SIZE = 5
const STATUSES = ['All Status', 'Online', 'Offline', 'Error']

const columns = [
  { key: 'id', header: 'Device ID', render: (d) => <span className="cell-strong">{d.id}</span> },
  { key: 'farm', header: 'Farm' },
  { key: 'field', header: 'Field' },
  { key: 'status', header: 'Status', render: (d) => <StatusBadge status={d.status} /> },
  { key: 'lastSeen', header: 'Last Seen' },
  {
    key: 'battery', header: 'Battery',
    render: (d) => d.battery == null ? '–' : <span className={d.battery < 20 ? 'battery-low' : ''}>{d.battery}%</span>,
  },
]

export default function Devices() {
  const [devices, setDevices] = useState(null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(STATUSES[0])
  const [farm, setFarm] = useState('All Farms')
  const [page, setPage] = useState(1)

  useEffect(() => { getDevices().then(setDevices).catch(() => setError(true)) }, [])

  const farmOptions = useMemo(() => ['All Farms', ...new Set((devices ?? []).map((d) => d.farm))], [devices])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (devices ?? []).filter((d) =>
      d.id.toLowerCase().includes(q) &&
      (status === STATUSES[0] || d.status === status) &&
      (farm === 'All Farms' || d.farm === farm))
  }, [devices, query, status, farm])

  // أي تغيير في الفلتر يرجّع لأول صفحة
  const change = (setter) => (v) => { setter(v); setPage(1) }

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (error) return <div className="card state">Couldn't load devices. Check your connection and refresh.</div>
  if (!devices) return <div className="card state">Loading devices…</div>

  return (
    <section className="card">
      <div className="toolbar">
        <SearchInput value={query} onChange={change(setQuery)} placeholder="Search by device ID" />
        <div className="filters">
          <SelectFilter label="Filter by status" value={status} onChange={change(setStatus)} options={STATUSES} />
          <SelectFilter label="Filter by farm" value={farm} onChange={change(setFarm)} options={farmOptions} />
        </div>
      </div>
      <DataTable columns={columns} rows={visible} rowKey="id" empty="No devices match these filters." />
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </section>
  )
}
