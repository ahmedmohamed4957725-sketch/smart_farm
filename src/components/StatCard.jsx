export default function StatCard({ label, value, change, up, tone, icon: Icon }) {
  return (
    <div className="card stat">
      <div>
        <div className="label">{label}</div>
        <div className="value">{value}</div>
        <div className={`change ${up ? 'up' : 'down'}`}>{change}</div>
      </div>
      <div className={`stat-icon tone-${tone}`}><Icon size={22} /></div>
    </div>
  )
}
