import { useEffect, useMemo, useState } from 'react'
import { ResponsiveContainer, BarChart, Bar, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'
import { getDetections } from '../api/disease.js'
import { DISEASES } from '../mocks/disease.js'
import ChartCard from '../components/ChartCard.jsx'
import DataTable from '../components/DataTable.jsx'
import SelectFilter from '../components/SelectFilter.jsx'
import Pagination from '../components/Pagination.jsx'
import LeafThumb from '../components/LeafThumb.jsx'
import '../components/ui.css'
import './disease.css'

const RANGES = { 'Last 7 Days': 7, 'Last 30 Days': 30, 'Last 90 Days': 90 }
const COLORS = { 'Late Blight': '#e5484d', 'Early Blight': '#f5a623', 'Powdery Mildew': '#3b82f6', 'Leaf Spot': '#8a5a2b', Healthy: '#1e9e57' }
const TREND_KEYS = ['Late Blight', 'Early Blight', 'Powdery Mildew']
const PAGE_SIZE = 5

const columns = [
  { key: 'leaf', header: 'Leaf', render: (d) => <LeafThumb disease={d.disease} imageUrl={d.imageUrl} /> },
  { key: 'farm', header: 'Farm' },
  { key: 'field', header: 'Field' },
  { key: 'disease', header: 'Disease', render: (d) => <span className="badge"><i style={{ background: COLORS[d.disease] }} />{d.disease}</span> },
  { key: 'confidence', header: 'Confidence', render: (d) => `${d.confidence}%` },
  { key: 'detectedAt', header: 'Date' },
]

// بنقسّم المدة لفترات (يومي / كل 5 أيام / كل 10 أيام) ونعد كل مرض في كل فترة
function buildTrend(rows, days) {
  const size = days === 7 ? 1 : days === 30 ? 5 : 10
  const buckets = Array.from({ length: days / size }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i * size) * 864e5)
    return { label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), 'Late Blight': 0, 'Early Blight': 0, 'Powdery Mildew': 0 }
  })
  rows.forEach((r) => {
    if (TREND_KEYS.includes(r.disease)) buckets[Math.floor((days - 1 - r.daysAgo) / size)][r.disease] += 1
  })
  return buckets
}

export default function DiseaseAnalytics() {
  const [all, setAll] = useState(null)
  const [error, setError] = useState(false)
  const [range, setRange] = useState('Last 30 Days')
  const [farm, setFarm] = useState('All Farms')
  const [page, setPage] = useState(1)

  useEffect(() => { getDetections().then(setAll).catch(() => setError(true)) }, [])

  const days = RANGES[range]
  const farmOptions = useMemo(() => ['All Farms', ...new Set((all ?? []).map((d) => d.farm))], [all])
  const rows = useMemo(
    () => (all ?? []).filter((d) => d.daysAgo < days && (farm === 'All Farms' || d.farm === farm)),
    [all, days, farm],
  )
  const distribution = useMemo(() => DISEASES.map((name) => ({ name, cases: rows.filter((r) => r.disease === name).length })), [rows])
  const trend = useMemo(() => buildTrend(rows, days), [rows, days])

  if (error) return <div className="card state">Couldn't load disease data. Check your connection and refresh.</div>
  if (!all) return <div className="card state">Loading disease analytics…</div>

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
        <ChartCard title="Disease Distribution">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={distribution}>
              <CartesianGrid stroke="#e3eae5" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="cases" name="Cases" radius={[4, 4, 0, 0]}>
                {distribution.map((d) => <Cell key={d.name} fill={COLORS[d.name]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Disease Trend">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trend}>
              <CartesianGrid stroke="#e3eae5" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip /><Legend />
              {TREND_KEYS.map((k) => <Line key={k} dataKey={k} stroke={COLORS[k]} strokeWidth={2} dot={false} />)}
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Recent Detections">
        <DataTable columns={columns} rows={visible} empty="No detections for this farm and date range." />
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </ChartCard>
    </>
  )
}
