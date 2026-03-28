import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import ResidentLayout from '../../components/ResidentLayout'
import ComplaintCard from '../../components/ComplaintCard'
import SkeletonLoader from '../../components/SkeletonLoader'
import AnnouncementCard from '../../components/AnnouncementCard'

export default function ResidentDashboard() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const [complaints, setComplaints] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    Promise.all([
      api.get(`/api/complaints?resident=${user.id}&limit=50`),
      api.get('/api/announcements')
    ]).then(([compRes, annRes]) => {
      setComplaints(compRes.data.complaints)
      setAnnouncements(annRes.data.slice(0, 3)) // Show top 3
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const statuses = ['All', 'New', 'In Review', 'Forwarded', 'In Progress', 'Resolved']
  const filtered = filter === 'All' ? complaints : complaints.filter((c) => c.status === filter)

  const statusCount = (s) => complaints.filter((c) => c.status === s).length

  return (
    <ResidentLayout>
      {/* Welcome */}
      <div style={{ background: 'linear-gradient(135deg, #3B82F6, #1A1A1A)', borderRadius: 18, padding: '1.5rem 2rem', marginBottom: '1.5rem', color: '#1E293B' }}>
        <h5 style={{ fontFamily: 'Poppins', fontWeight: 700, marginBottom: 4 }}>
          {t('hello')}, {user?.name?.split(' ')[0]}! 👋
        </h5>
        <p style={{ color: 'rgba(255,255,255,0.7)', margin: '0 0 1.2rem', fontSize: '0.88rem' }}>
          {t('Ward')} : {user?.ward || '7'}
        </p>
        <Link to="/resident/complaint/new" className="btn-gold" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 20px', borderRadius: 10 }}>
          <i className="bi bi-plus-circle" /> {t('submit_complaint')}
        </Link>
      </div>

      {/* Recent Announcements */}
      {announcements.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>
              📢 {t('announcements')}
            </h6>
            <Link to="/announcements" style={{ fontSize: '0.85rem', color: '#3B82F6', fontWeight: 600, textDecoration: 'none' }}>
              View All
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {announcements.map(ann => <AnnouncementCard key={ann._id} ann={ann} limitBody />)}
          </div>
        </div>
      )}

      {/* Mini Stats */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total', value: complaints.length, color: '#3B82F6', icon: 'bi-clipboard' },
          { label: t('status_resolved'), value: statusCount('Resolved'), color: '#27ae60', icon: 'bi-check-circle' },
          { label: 'Pending', value: complaints.length - statusCount('Resolved'), color: '#e67e22', icon: 'bi-clock' },
        ].map((s) => (
          <div key={s.label} className="col-4">
            <div style={{ background: '#1E293B', borderRadius: 14, padding: '1rem', textAlign: 'center', boxShadow: '0 2px 8px rgba(59,130,246,0.07)' }}>
              <i className={`bi ${s.icon}`} style={{ fontSize: '1.4rem', color: s.color, display: 'block', marginBottom: 4 }} />
              <div style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '1.5rem', color: '#3B82F6' }}>{s.value}</div>
              <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 500 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginBottom: '1rem' }}>
        {statuses.map((s) => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '5px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
            background: filter === s ? '#3B82F6' : '#1E293B', color: filter === s ? '#1E293B' : '#94A3B8',
            fontSize: '0.8rem', fontWeight: 600, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', transition: 'all 0.2s',
          }}>
            {s} {s !== 'All' && statusCount(s) > 0 ? `(${statusCount(s)})` : ''}
          </button>
        ))}
      </div>

      {/* Complaints */}
      <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1rem' }}>
        {t('my_complaints')} {filtered.length > 0 ? `(${filtered.length})` : ''}
      </h6>
      {loading ? <SkeletonLoader count={3} /> : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
          <p style={{ marginBottom: '1rem' }}>{t('no_complaints')}</p>
          <Link to="/resident/complaint/new" className="btn-gold" style={{ textDecoration: 'none', padding: '8px 24px', borderRadius: 10 }}>
            {t('submit_complaint')}
          </Link>
        </div>
      ) : filtered.map((c) => <ComplaintCard key={c._id} complaint={c} />)}
    </ResidentLayout>
  )
}
