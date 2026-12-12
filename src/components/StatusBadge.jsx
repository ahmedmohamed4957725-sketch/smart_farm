const tones = {
  Active: 'ok', Online: 'ok', Accepted: 'ok',
  Inactive: 'bad', Offline: 'bad', Rejected: 'bad', Error: 'bad',
  Pending: 'warn',
}

export default function StatusBadge({ status }) {
  return <span className={`pill pill-${tones[status] ?? 'warn'}`}>{status}</span>
}
