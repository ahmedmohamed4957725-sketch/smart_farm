import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { getFarms } from '../api/farms.js'
import DataTable from '../components/DataTable.jsx'
import SearchInput from '../components/SearchInput.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Pagination from '../components/Pagination.jsx'
import '../components/ui.css'

const PAGE_SIZE = 5

const columns = [
  { key: 'name', header: 'Farm Name', render: (f) => <span className="cell-strong">{f.name}</span> },
  { key: 'location', header: 'Location' },
  { key: 'fields', header: 'Fields' },
  { key: 'devices', header: 'Devices' },
  { key: 'status', header: 'Status', render: (f) => <StatusBadge status={f.status} /> },
  { key: 'action', header: 'Action', render: (f) => <Link className="row-link" to={`/farms/${f.id}`}>View</Link> },
]

export default function Farms() {
  const [farms, setFarms] = useState(null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => { getFarms().then(setFarms).catch(() => setError(true)) }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (farms ?? []).filter((f) => f.name.toLowerCase().includes(q) || f.location.toLowerCase().includes(q))
  }, [farms, query])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const onSearch = (value) => { setQuery(value); setPage(1) }

  if (error) return <div className="card state">Couldn't load farms. Check your connection and refresh.</div>
  if (!farms) return <div className="card state">Loading farms…</div>

  return (
    <section className="card">
      <div className="toolbar">
        <SearchInput value={query} onChange={onSearch} placeholder="Search farms or locations" />
        <button className="btn-inline"><Plus size={16} /> Add Farm</button>
      </div>
      <DataTable columns={columns} rows={visible} empty="No farms match your search." />
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </section>
  )
}
