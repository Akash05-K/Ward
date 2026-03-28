import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { io } from 'socket.io-client'
import api from '../../api/axios'
import ResidentLayout from '../../components/ResidentLayout'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../components/ToastNotification'

export default function ComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [upvoted, setUpvoted] = useState(false)
  const [upvoteCount, setUpvoteCount] = useState(0)

  useEffect(() => {
    api.get(`/api/complaints/${id}`).then((r) => {
      setData(r)
      setUpvoteCount(r.data.complaint.upvoteCount)
      setLoading(false)
    }).catch(() => { showToast('Could not load complaint', 'error'); setLoading(false) })
    api.get(`/api/complaints/${id}/upvote/check`).then((r) => setUpvoted(r.data.upvoted)).catch(() => {})

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000')
    socket.on('status-update', (payload) => {
      if (payload.complaintId === id) {
        setData((prev) => prev ? { ...prev, data: { ...prev.data, complaint: { ...prev.data.complaint, status: payload.newStatus } } } : prev)
        showToast(`Status updated to: ${payload.newStatus}`, 'info')
      }
    })
    return () => socket.disconnect()
  }, [id])

  const handleUpvote = async () => {
    try {
      if (upvoted) {
        await api.delete(`/api/complaints/${id}/upvote`)
        setUpvoted(false); setUpvoteCount((n) => n - 1)
      } else {
        await api.post(`/api/complaints/${id}/upvote`)
        setUpvoted(true); setUpvoteCount((n) => n + 1)
        showToast(t('upvoted'), 'success')
      }
    } catch (err) { showToast('Action failed', 'error') }
  }

  if (loading) return <ResidentLayout><div style={{ textAlign: 'center', padding: '4rem' }}><div className="spinner-border text-secondary" /></div></ResidentLayout>
  if (!data) return <ResidentLayout><div style={{ textAlign: 'center', padding: '4rem', color: '#94A3B8' }}>Complaint not found</div></ResidentLayout>

  const { complaint, logs } = data.data

  return (
    <ResidentLayout>
      <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', marginBottom: '1rem', fontSize: '0.85rem' }}>
        ← {t('back')}
      </button>

      <div style={{ background: '#1E293B', borderRadius: 16, padding: '1.5rem', marginBottom: '1rem', boxShadow: '0 2px 12px rgba(59,130,246,0.07)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: 10 }}>
          <h5 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0, flex: 1 }}>{complaint.title}</h5>
          <StatusBadge status={complaint.status} />
        </div>
        <p style={{ color: '#F8FAFC', lineHeight: 1.7, marginBottom: '1rem' }}>{complaint.description}</p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: '1rem', fontSize: '0.82rem' }}>
          <span style={{ background: '#334155', color: '#3B82F6', padding: '3px 12px', borderRadius: 20, fontWeight: 600 }}>{complaint.category}</span>
          {complaint.location?.address && <span style={{ color: '#94A3B8' }}>📍 {complaint.location.address}</span>}
          <span style={{ color: '#94A3B8' }}>📅 {new Date(complaint.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</span>
        </div>

        {/* Photos */}
        {complaint.photoUrls?.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '1rem' }}>
            {complaint.photoUrls.map((url, i) => (
              <img key={i} src={url} alt="" style={{ width: 100, height: 80, objectFit: 'cover', borderRadius: 10, border: '2px solid #e9ecef', cursor: 'pointer' }}
                onClick={() => window.open(url, '_blank')} />
            ))}
          </div>
        )}

        {/* Councillor Note */}
        {complaint.councillorNote && (
          <div style={{ background: '#f0f8ff', borderLeft: '4px solid #2e6da4', borderRadius: '0 10px 10px 0', padding: '10px 14px', marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3B82F6', marginBottom: 4 }}>💬 {t('councillor_note')}</div>
            <div style={{ fontSize: '0.88rem', color: '#333' }}>{complaint.councillorNote}</div>
          </div>
        )}
        {complaint.forwardedTo && (
          <div style={{ fontSize: '0.82rem', color: '#e67e22', marginBottom: '0.5rem' }}>
            <i className="bi bi-send me-1" /> {t('forward_to')}: {complaint.forwardedTo}
          </div>
        )}

        {/* Upvote */}
        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={handleUpvote} style={{ background: upvoted ? '#e9f7ef' : '#334155', border: `2px solid ${upvoted ? '#27ae60' : '#dee2e6'}`, borderRadius: 10, padding: '6px 16px', cursor: 'pointer', color: upvoted ? '#27ae60' : '#94A3B8', fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="bi bi-hand-thumbs-up" /> {upvoted ? t('remove_upvote') : t('upvote')} · {upvoteCount}
          </button>
          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>ID: {complaint._id?.slice(-6).toUpperCase()}</span>
        </div>
      </div>

      {/* Timeline */}
      {logs?.length > 0 && (
        <div style={{ background: '#1E293B', borderRadius: 16, padding: '1.5rem', boxShadow: '0 2px 12px rgba(59,130,246,0.07)' }}>
          <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1.2rem' }}>🕐 {t('status_history')}</h6>
          <div className="timeline">
            {logs.map((log, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-dot" style={{ background: i === logs.length - 1 ? '#27ae60' : '#F5A623' }} />
                <div style={{ background: '#334155', borderRadius: 10, padding: '10px 14px' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#3B82F6', marginBottom: 2 }}>
                    {log.fromStatus ? `${log.fromStatus} → ` : ''}<StatusBadge status={log.toStatus} />
                  </div>
                  {log.note && <div style={{ fontSize: '0.8rem', color: '#F8FAFC', marginTop: 4 }}>{log.note}</div>}
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: 4 }}>
                    {new Date(log.changedAt).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ResidentLayout>
  )
}
