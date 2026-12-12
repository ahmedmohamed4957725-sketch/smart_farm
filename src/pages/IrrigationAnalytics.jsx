import { useEffect, useMemo, useState } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts'
import { getRecommendations, getPumps, setPump } from '../api/irrigation.js'
import ChartCard from '../components/ChartCard.jsx'
import DataTable from '../components/DataTable.jsx'
import SelectFilter from '../components/SelectFilter.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Pagination from '../components/Pagination.jsx'
import '../components/ui.css'
import './disease.css' // .two-col و .toolbar.end مشتركين
import './irrigation.css'

const RANGES = { 'Last 7 Days': 7, 'Last 30 Days': 30, 'Last 90 Days': 90 }
const PAGE_SIZE = 5
const L = (n) => `${n.toLocaleString()} L`

const columns = [
  { key: 'farm', header: 'Farm', render: (r) => <span className="cell-strong">{r.farm}</span> },
  { key: 'field', header: 'Field' },
  { key: 'recommended', header: 'Recommended (L)', render: (r) => r.recommended.toLocaleString() },
  { key: 'applied', header: 'Applied (L)', render: (r) => r.applied.toLocaleString() },
  { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  { key: 'date', header: 'Date' },
]

// مجموع اللترات المطبّقة في كل فترة (يومي / كل 5 أيام / كل 10 أيام)
function buildUsage(rows, days) {
  const size = days === 7 ? 1 : days === 30 ? 5 : 10
  const buckets = Array.from({ length: days / size }, (_, i) => ({
    label: new Date(Date.now() - (days - 1 - i * size) * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    liters: 0,
  }))
  rows.forEach((r) => { buckets[Math.floor((days - 1 - r.daysAgo) / size)].liters += r.applied })
  return buckets
}

export default function IrrigationAnalytics() {
  const [recs, setRecs] = useState(null)
  const [pumps, setPumps] = useState([])
  const [error, setError] = useState(false)
  const [range, setRange] = useState('Last 30 Days')
  const [farm, setFarm] = useState('All Farms')
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(null)
  const [pumpError, setPumpError] = useState('')

  useEffect(() => {
    Promise.all([getRecommendations(), getPumps()])
      .then(([r, p]) => { setRecs(r); setPumps(p) })
      .catch(() => setError(true))
  }, [])

  const days = RANGES[range]
  const farmOptions = useMemo(() => ['All Farms', ...new Set((recs ?? []).map((r) => r.farm))], [recs])
  const rows = useMemo(
    () => (recs ?? []).filter((r) => r.daysAgo < days && (farm === 'All Farms' || r.farm === farm)),
    [recs, days, farm],
  )
  const usage = useMemo(() => buildUsage(rows, days), [rows, days])
  const accepted = rows.filter((r) => r.status === 'Accepted').length
  const rejected = rows.length - accepted
  const pct = rows.length ? Math.round((accepted / rows.length) * 100) : 0
  const summary = [{ name: 'Accepted', value: accepted, color: '#1e9e57' }, { name: 'Rejected', value: rejected, color: '#f5a623' }]
  const visiblePumps = pumps.filter((p) => farm === 'All Farms' || p.farm === farm)

  const togglePump = async (p) => {
    setBusy(p.id); setPumpError('')
    try {
      const res = await setPump(p.id, !p.on)
      setPumps((list) => list.map((x) => (x.id === res.id ? { ...x, on: res.on } : x)))
    } catch {
      setPumpError(`Couldn't update the pump in ${p.field}. Try again.`)
    } finally { setBusy(null) }
  }

  if (error) return <div className="card state">Couldn't load irrigation data. Check your connection and refresh.</div>
  if (!recs) return <div className="card state">Loading irrigation analytics…</div>

  const totalPages = Math.ceil(rows.length / PAGE_SIZE)
  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const change = (setter) => (v) => { setter(v); setPage(1) }

  return (
    <>
      <div className="toolbar end">
        <div className="filters">
          <SelectFilter label="Date range" value={range} onChange={change(setRange)} options={Object.keys(RANGES)} />
          <SelectFilter label="Farm" value={farm} onChange={change(setFarm)} options={farmOptions} />
        </div>
      </div>

      <div className="two-col">
        <ChartCard title="Water Usage Over Time (Liters)">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={usage}>
              <CartesianGrid stroke="#e3eae5" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => L(v)} />
              <Line dataKey="liters" name="Water used" stroke="#1e9e57" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Recommendation Summary">
          <div className="donut-wrap">
            <div style={{ position: 'relative', width: 170, height: 170 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={summary} dataKey="value" innerRadius={55} outerRadius={80} paddingAngle={2}>
                    {summary.map((s) => <Cell key={s.name} fill={s.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
                <div><b style={{ fontSize: 24 }}>{pct}%</b><br /><small style={{ color: 'var(--muted)' }}>Accepted</small></div>
              </div>
            </div>
            <div className="legend">
              {summary.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name} ({s.value})</span>)}
            </div>
          </div>
          <div className="total-line">Total Recommendations<b>{rows.length}</b></div>
        </ChartCard>
      </div>

      <ChartCard title="Manual Pump Control">
        <div className="pump-list">
          {visiblePumps.length === 0 && <div className="state">No pumps registered for this farm.</div>}
          {visiblePumps.map((p) => (
            <div className="pump-row" key={p.id}>
              <div>{p.farm}<small>{p.field}</small></div>
              <div className="pump-ctl">
                <span className={`pill ${p.on ? 'pill-ok' : 'pill-warn'}`}>{p.on ? 'Running' : 'Stopped'}</span>
                <button
                  className="switch" role="switch" aria-checked={p.on} disabled={busy === p.id}
                  aria-label={`Pump for ${p.farm}, ${p.field}`} onClick={() => togglePump(p)}
                />
              </div>
            </div>
          ))}
        </div>
        {pumpError && <div className="error" role="alert" style={{ marginTop: 10 }}>{pumpError}</div>}
      </ChartCard>

      <ChartCard title="Irrigation Recommendations">
        <DataTable columns={columns} rows={visible} empty="No recommendations for this farm and date range." />
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </ChartCard>
    </>
  )
}
