import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Sprout } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { getFarm } from '../api/farms.js'
import { getDevices } from '../api/devices.js'
import DataTable from '../components/DataTable.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Tabs from '../components/Tabs.jsx'
import FarmMap from '../components/FarmMap.jsx'
import '../components/ui.css'
import './farm.css'

const TABS = ['Overview', 'Fields', 'Devices', 'Activity', 'Irrigation']
const healthColors = { Online: '#1e9e57', Offline: '#f5a623', Error: '#e5484d' }

const fieldColumns = [
  { key: 'name', header: 'Field', render: (f) => <span className="cell-strong">{f.name}</span> },
  { key: 'crop', header: 'Crop' },
  { key: 'area', header: 'Area' },
  { key: 'moisture', header: 'Soil Moisture', render: (f) => `${f.moisture}%` },
]
const deviceColumns = [
  { key: 'id', header: 'Device ID', render: (d) => <span className="cell-strong">{d.id}</span> },
  { key: 'field', header: 'Field' },
  { key: 'status', header: 'Status', render: (d) => <StatusBadge status={d.status} /> },
  { key: 'lastSeen', header: 'Last Seen' },
  { key: 'battery', header: 'Battery', render: (d) => (d.battery == null ? '–' : `${d.battery}%`) },
]

function ActivityList({ items }) {
  return (
    <ul className="activity">
      {items.map((a) => (
        <li key={a.id}><i className={`tone-dot-${a.tone}`} /><div>{a.text}<small>{a.time}</small></div></li>
      ))}
    </ul>
  )
}

export default function FarmDetails() {
  const { id } = useParams()
  const [farm, setFarm] = useState(undefined) // undefined = loading, null = not found
  const [devices, setDevices] = useState([])
  const [error, setError] = useState(false)
  const [tab, setTab] = useState(TABS[0])

  useEffect(() => {
    setFarm(undefined)
    getFarm(id).then(setFarm).catch(() => setError(true))
    getDevices().then(setDevices).catch(() => {})
  }, [id])

  if (error) return <div className="card state">Couldn't load this farm. Check your connection and refresh.</div>
  if (farm === undefined) return <div className="card state">Loading farm…</div>
  if (farm === null) return <div className="card state">This farm doesn't exist. <Link className="row-link" to="/farms">Back to farms</Link></div>

  const { online, offline, error: err } = farm.health
  const healthData = [{ name: 'Online', value: online }, { name: 'Offline', value: offline }, { name: 'Error', value: err }]
  const pct = Math.round((online / farm.devices) * 100)
  const farmDevices = devices.filter((d) => d.farm === farm.name)

  return (
    <>
      <Link className="back" to="/farms"><ArrowLeft size={16} /> Back to farms</Link>

      <section className="card">
        <div className="farm-head">
          <div className="farm-logo"><Sprout size={28} /></div>
          <div className="farm-title">
            <h2>{farm.name}</h2>
            <p><MapPin size={14} /> {farm.location}, Egypt</p>
          </div>
          <div className="farm-stats">
            <div><b>{farm.fields}</b><span>Fields</span></div>
            <div><b>{farm.devices}</b><span>Devices</span></div>
            <div><b>{farm.hectares}</b><span>Hectares</span></div>
            <div><span>Farm Status</span><StatusBadge status={farm.status} /></div>
          </div>
        </div>

        <Tabs tabs={TABS} active={tab} onChange={setTab} />

        <div className="tab-body">
          {tab === 'Overview' && (
            <div className="detail-grid">
              <div>
                <h3>Device Health</h3>
                <div className="health">
                  <div style={{ position: 'relative', width: 130, height: 130 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={healthData} dataKey="value" innerRadius={42} outerRadius={60} paddingAngle={2}>
                          {healthData.map((h) => <Cell key={h.name} fill={healthColors[h.name]} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
                      <div><b style={{ fontSize: 20 }}>{pct}%</b><br /><small style={{ color: 'var(--muted)' }}>Online</small></div>
                    </div>
                  </div>
                  <div className="legend">
                    {healthData.map((h) => <span key={h.name}><i style={{ background: healthColors[h.name] }} />{h.name} ({h.value})</span>)}
                  </div>
                </div>
              </div>
              <div>
                <h3>Recent Activity</h3>
                <ActivityList items={farm.activity} />
              </div>
              <FarmMap center={farm.coords} name={farm.name} />
            </div>
          )}

          {tab === 'Fields' && <DataTable columns={fieldColumns} rows={farm.fieldsList} empty="No fields added to this farm yet." />}
          {tab === 'Devices' && <DataTable columns={deviceColumns} rows={farmDevices} rowKey="id" empty="No devices are registered to this farm yet." />}
          {tab === 'Activity' && <ActivityList items={farm.activity} />}
          {tab === 'Irrigation' && (
            <div className="kv">
              <div><span>Mode</span><b>{farm.irrigation.mode}</b></div>
              <div><span>Last run</span><b>{farm.irrigation.lastRun}</b></div>
              <div><span>Next scheduled run</span><b>{farm.irrigation.nextRun}</b></div>
              <div><span>Water used today</span><b>{farm.irrigation.waterToday}</b></div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
