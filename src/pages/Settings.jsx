import { useEffect, useState } from 'react'
import { getSettings, saveSettings, changePassword } from '../api/settings.js'
import ChartCard from '../components/ChartCard.jsx'
import '../components/ui.css'
import './irrigation.css' // .switch مشترك
import './settings.css'

// بيدير حالة "جاري الحفظ / تم الحفظ / فشل" لكل نموذج
function useSubmit(action) {
  const [state, setState] = useState({ saving: false, ok: false, error: '' })
  const run = async (...args) => {
    setState({ saving: true, ok: false, error: '' })
    try {
      await action(...args)
      setState({ saving: false, ok: true, error: '' })
      return true
    } catch (e) {
      setState({ saving: false, ok: false, error: e.message || "Couldn't save. Try again." })
      return false
    }
  }
  return [state, run, () => setState((s) => ({ ...s, ok: false }))]
}

function SaveBar({ state, label = 'Save changes' }) {
  return (
    <div className="save-bar">
      <button className="btn-inline" type="submit" disabled={state.saving}>{state.saving ? 'Saving…' : label}</button>
      {state.ok && <span className="saved" role="status">Saved</span>}
      {state.error && <span className="error" role="alert">{state.error}</span>}
    </div>
  )
}

function ProfileCard({ profile, onSave }) {
  const [name, setName] = useState(profile.name)
  const [state, run, clear] = useSubmit(onSave)
  return (
    <ChartCard title="Profile">
      <form className="form" onSubmit={(e) => { e.preventDefault(); run('profile', { ...profile, name: name.trim() }) }}>
        <label>Name<input required value={name} onChange={(e) => { setName(e.target.value); clear() }} /></label>
        <label>Email<input disabled value={profile.email} /><span className="hint">Email can't be changed here.</span></label>
        <SaveBar state={state} />
      </form>
    </ChartCard>
  )
}

function PasswordCard() {
  const empty = { current: '', next: '', confirm: '' }
  const [f, setF] = useState(empty)
  const [state, run] = useSubmit(async () => {
    if (f.next !== f.confirm) throw new Error("Passwords don't match.")
    await changePassword(f.current, f.next)
    setF(empty)
  })
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  return (
    <ChartCard title="Change Password">
      <form className="form" onSubmit={(e) => { e.preventDefault(); run() }}>
        <label>Current password<input required type="password" autoComplete="current-password" value={f.current} onChange={set('current')} /></label>
        <label>New password<input required type="password" minLength={8} autoComplete="new-password" value={f.next} onChange={set('next')} /><span className="hint">At least 8 characters.</span></label>
        <label>Confirm new password<input required type="password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} /></label>
        <SaveBar state={state} label="Update password" />
      </form>
    </ChartCard>
  )
}

const THRESHOLDS = [
  { key: 'soilMoistureMin', label: 'Low soil moisture (%)', hint: 'Alert when soil moisture drops below this value.', min: 0, max: 100 },
  { key: 'temperatureMax', label: 'High temperature (°C)', hint: 'Alert when air temperature goes above this value.', min: 0, max: 60 },
  { key: 'batteryMin', label: 'Low device battery (%)', hint: 'Alert when a device battery drops below this value.', min: 0, max: 100 },
]

function ThresholdsCard({ thresholds, onSave }) {
  const [v, setV] = useState(thresholds)
  const [state, run, clear] = useSubmit(onSave)
  return (
    <ChartCard title="Alert Thresholds">
      <form className="form" onSubmit={(e) => { e.preventDefault(); run('thresholds', v) }}>
        {THRESHOLDS.map((t) => (
          <label key={t.key}>{t.label}
            <input required type="number" min={t.min} max={t.max} value={v[t.key]}
              onChange={(e) => { setV((x) => ({ ...x, [t.key]: e.target.value === '' ? '' : Number(e.target.value) })); clear() }} />
            <span className="hint">{t.hint}</span>
          </label>
        ))}
        <SaveBar state={state} />
      </form>
    </ChartCard>
  )
}

const NOTIFICATIONS = [
  { key: 'disease', label: 'Disease alerts' },
  { key: 'irrigation', label: 'Irrigation alerts' },
  { key: 'device', label: 'Device offline or low battery' },
  { key: 'email', label: 'Email me critical alerts' },
]

function NotificationsCard({ notifications, onSave }) {
  const [v, setV] = useState(notifications)
  const [state, run, clear] = useSubmit(onSave)
  return (
    <ChartCard title="Notifications">
      <form onSubmit={(e) => { e.preventDefault(); run('notifications', v) }}>
        {NOTIFICATIONS.map((n) => (
          <div className="setting-row" key={n.key}>
            <span id={`n-${n.key}`}>{n.label}</span>
            <button type="button" className="switch" role="switch" aria-checked={v[n.key]} aria-labelledby={`n-${n.key}`}
              onClick={() => { setV((x) => ({ ...x, [n.key]: !x[n.key] })); clear() }} />
          </div>
        ))}
        <SaveBar state={state} />
      </form>
    </ChartCard>
  )
}

export default function Settings() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => { getSettings().then(setData).catch(() => setError(true)) }, [])

  const save = async (section, values) => {
    await saveSettings(section, values)
    setData((d) => ({ ...d, [section]: values }))
  }

  if (error) return <div className="card state">Couldn't load settings. Check your connection and refresh.</div>
  if (!data) return <div className="card state">Loading settings…</div>

  return (
    <div className="settings-grid">
      <div className="settings-col">
        <ProfileCard profile={data.profile} onSave={save} />
        <PasswordCard />
      </div>
      <div className="settings-col">
        <ThresholdsCard thresholds={data.thresholds} onSave={save} />
        <NotificationsCard notifications={data.notifications} onSave={save} />
      </div>
    </div>
  )
}
