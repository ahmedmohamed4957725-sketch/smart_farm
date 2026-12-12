import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sprout, Wifi, TriangleAlert, Droplet } from 'lucide-react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, BarChart, Bar } from 'recharts'
import { getOverview } from '../api/overview.js'
import StatCard from '../components/StatCard.jsx'
import ChartCard from '../components/ChartCard.jsx'

const icons = { farms: Sprout, devices: Wifi, alerts: TriangleAlert, water: Droplet }
const alertColors = { Disease: '#f5a623', Irrigation: '#1e9e57', Device: '#3b82f6' }

export default function Overview() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => { getOverview().then(setData).catch(() => setError(true)) }, [])

  if (error) return <div className="card state">Couldn't load the overview. Check your connection and refresh.</div>
  if (!data) return <div className="card state">Loading overview…</div>

  const total = data.alertsByType.reduce((s, a) => s + a.value, 0)

  return (
    <>
      <div className="stats">
        {data.stats.map((s) => <StatCard key={s.key} {...s} icon={icons[s.key]} />)}
      </div>

      <div className="grid-2">
        <ChartCard title="Sensor Overview">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.sensors}>
              <CartesianGrid stroke="#e3eae5" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip /><Legend />
              <Line dataKey="moisture" name="Soil Moisture (%)" stroke="#1e9e57" dot={false} strokeWidth={2} />
              <Line dataKey="temperature" name="Temperature (°C)" stroke="#f5a623" dot={false} strokeWidth={2} />
              <Line dataKey="humidity" name="Humidity (%)" stroke="#3b82f6" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Alerts by Type">
          <div className="donut-wrap">
            <div style={{ position: 'relative', width: 170, height: 170 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={data.alertsByType} dataKey="value" innerRadius={55} outerRadius={80} paddingAngle={2}>
                    {data.alertsByType.map((a) => <Cell key={a.name} fill={alertColors[a.name]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
                <div><b style={{ fontSize: 24 }}>{total}</b><br /><small style={{ color: 'var(--muted)' }}>Total</small></div>
              </div>
            </div>
            <div className="legend">
              {data.alertsByType.map((a) => (
                <span key={a.name}><i style={{ background: alertColors[a.name] }} />{a.name} ({a.value})</span>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      <div className="grid-2b">
        <ChartCard title="Recent Alerts">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Type</th><th>Farm</th><th>Message</th><th>Time</th></tr></thead>
              <tbody>
                {data.recentAlerts.map((a) => (
                  <tr key={a.id}>
                    <td><span className="badge"><i style={{ background: alertColors[a.type] }} />{a.type}</span></td>
                    <td>{a.farm}</td><td>{a.message}</td><td>{a.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link className="link" to="/alerts">View all alerts</Link>
        </ChartCard>

        <ChartCard title="Top Farms by Water Savings">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={data.topFarms}>
              <CartesianGrid stroke="#e3eae5" vertical={false} />
              <XAxis dataKey="farm" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v.toLocaleString()} L`} />
              <Bar dataKey="liters" name="Liters" fill="#1e9e57" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  )
}
