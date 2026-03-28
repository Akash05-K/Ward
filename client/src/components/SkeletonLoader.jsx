export function SkeletonCard() {
  return (
    <div className="complaint-card mb-3" style={{ cursor: 'default' }}>
      <div className="skeleton mb-2" style={{ height: 18, width: '60%' }} />
      <div className="skeleton mb-2" style={{ height: 13, width: '90%' }} />
      <div className="skeleton mb-2" style={{ height: 13, width: '75%' }} />
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <div className="skeleton" style={{ height: 24, width: 80, borderRadius: 20 }} />
        <div className="skeleton" style={{ height: 24, width: 60, borderRadius: 20 }} />
      </div>
    </div>
  )
}

export function SkeletonStat() {
  return (
    <div className="stat-card">
      <div className="skeleton mb-3" style={{ height: 52, width: 52, borderRadius: 14 }} />
      <div className="skeleton mb-2" style={{ height: 36, width: '50%' }} />
      <div className="skeleton" style={{ height: 14, width: '70%' }} />
    </div>
  )
}

export default function SkeletonLoader({ count = 3 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </>
  )
}
