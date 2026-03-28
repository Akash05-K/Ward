import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { useAuth } from '../context/AuthContext'

const categoryIcons = {
  Roads: '🛣️', Water: '💧', Drainage: '🌊', Electricity: '⚡',
  Sanitation: '🗑️', 'Street Lights': '💡', Parks: '🌳', Other: '📋',
}

export default function ComplaintCard({ complaint, onClick }) {
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleClick = () => {
    if (onClick) return onClick(complaint)
    const path = user?.role === 'councillor'
      ? `/councillor/complaints/${complaint._id}`
      : `/resident/complaint/${complaint._id}`
    navigate(path)
  }

  return (
    <div className="complaint-card mb-3" onClick={handleClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '1.3rem' }}>{categoryIcons[complaint.category] || '📋'}</span>
          <h6 style={{ margin: 0, fontFamily: 'Poppins', fontWeight: 600, fontSize: '0.95rem', color: '#3B82F6' }}>
            {complaint.title}
          </h6>
        </div>
        <StatusBadge status={complaint.status} />
      </div>
      <p style={{ margin: '0 0 10px', color: '#94A3B8', fontSize: '0.83rem', lineHeight: 1.5 }}>
        {complaint.description?.substring(0, 100)}{complaint.description?.length > 100 ? '...' : ''}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.75rem', background: '#334155', color: '#3B82F6', padding: '2px 10px', borderRadius: 20, fontWeight: 600 }}>
          {complaint.category}
        </span>
        {complaint.upvoteCount > 0 && (
          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
            👍 {complaint.upvoteCount}
          </span>
        )}
        {complaint.location?.address && (
          <span style={{ fontSize: '0.73rem', color: '#94A3B8' }}>
            📍 {complaint.location.address.substring(0, 30)}...
          </span>
        )}
        <span style={{ fontSize: '0.73rem', color: '#94A3B8', marginLeft: 'auto' }}>
          {new Date(complaint.createdAt).toLocaleDateString('en-IN')}
        </span>
      </div>
      {complaint.residentId?.name && (
        <div style={{ marginTop: 8, fontSize: '0.75rem', color: '#94A3B8' }}>
          👤 {complaint.residentId.name}
        </div>
      )}
    </div>
  )
}
