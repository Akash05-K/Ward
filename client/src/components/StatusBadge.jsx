const icons = {
  New: '🔴',
  'In Review': '🟡',
  Forwarded: '🔵',
  'In Progress': '🟠',
  Resolved: '🟢',
}

export default function StatusBadge({ status }) {
  const cls = (status || 'New').replace(/\s+/g, '-')
  return (
    <span className={`badge-status badge-${cls}`}>
      <span>{icons[status] || '⚪'}</span>
      {status || 'New'}
    </span>
  )
}
