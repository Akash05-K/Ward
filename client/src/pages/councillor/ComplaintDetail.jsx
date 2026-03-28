import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../../api/axios'
import CouncillorLayout from '../../components/CouncillorLayout'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../components/ToastNotification'

const STATUSES = ['New', 'In Review', 'Forwarded', 'In Progress', 'Resolved']

export default function CouncillorComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [update, setUpdate] = useState({ status: '', councillorNote: '', forwardedTo: '' })

  useEffect(() => {
    api.get(`/api/complaints/${id}`).then((r) => {
      setData(r.data)
      setUpdate({ status: r.data.complaint.status, councillorNote: r.data.complaint.councillorNote || '', forwardedTo: r.data.complaint.forwardedTo || '' })
      setLoading(false)
    }).catch(() => { showToast('Could not load complaint', 'error'); setLoading(false) })
  }, [id])

  const handleUpdate = async () => {
    setUpdating(true)
    try {
      const res = await api.patch(`/api/complaints/${id}/status`, update)
      setData((prev) => ({ ...prev, complaint: res.data }))
      showToast(t('status_updated'), 'success')
      api.get(`/api/complaints/${id}`).then((r) => setData(r.data))
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error')
    } finally { setUpdating(false) }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this complaint permanently?')) return
    setDeleting(true)
    try {
      await api.delete(`/api/complaints/${id}`)
      showToast('Complaint deleted', 'success')
      navigate('/councillor/complaints')
    } catch (err) {
      showToast('Delete failed', 'error'); setDeleting(false)
    }
  }

  if (loading) return <CouncillorLayout><div style={{ textAlign: 'center', padding: '4rem' }}><div className="spinner-border text-secondary" /></div></CouncillorLayout>
  if (!data) return <CouncillorLayout><div style={{ textAlign: 'center', padding: '4rem', color: '#94A3B8' }}>Not found</div></CouncillorLayout>

  const { complaint, logs } = data

  return (
    <CouncillorLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <button onClick={() => navigate('/councillor/complaints')} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '0.85rem' }}>← {t('back')}</button>
        <button onClick={handleDelete} disabled={deleting} style={{ background: '#7F1D1D', border: 'none', color: '#e74c3c', padding: '6px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}>
          <i className="bi bi-trash me-1" />{deleting ? 'Deleting...' : t('delete')}
        </button>
      </div>

      <div className="row g-4">
        {/* Complaint Info */}
        <div className="col-lg-7">
          <div style={{ background: '#1E293B', borderRadius: 16, padding: '1.5rem', boxShadow: '0 2px 12px rgba(59,130,246,0.07)', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: 10 }}>
              <h5 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>{complaint.title}</h5>
              <StatusBadge status={complaint.status} />
            </div>
            <p style={{ color: '#F8FAFC', lineHeight: 1.7, marginBottom: '1rem' }}>{complaint.description}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: '1rem', fontSize: '0.82rem' }}>
              <span style={{ background: '#334155', color: '#3B82F6', padding: '3px 12px', borderRadius: 20, fontWeight: 600 }}>{complaint.category}</span>
              {complaint.location?.address && <span style={{ color: '#94A3B8' }}>📍 {complaint.location.address}</span>}
              <span style={{ color: '#94A3B8' }}>👍 {complaint.upvoteCount}</span>
              <span style={{ color: '#94A3B8' }}>📅 {new Date(complaint.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</span>
            </div>
            {complaint.residentId && (
              <div style={{ background: '#334155', borderRadius: 10, padding: '10px 14px', marginBottom: '1rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#3B82F6', marginBottom: 2 }}>👤 Resident Details</div>
                <div style={{ fontSize: '0.82rem', color: '#F8FAFC' }}>{complaint.residentId.name} · {complaint.residentId.email} · {complaint.residentId.phone}</div>
              </div>
            )}
            {complaint.photoUrls?.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {complaint.photoUrls.map((url, i) => (
                  <img key={i} src={url} alt="" style={{ width: 110, height: 85, objectFit: 'cover', borderRadius: 10, border: '2px solid #e9ecef', cursor: 'pointer' }} onClick={() => window.open(url, '_blank')} />
                ))}
              </div>
            )}
          </div>

          {/* Status Timeline */}
          {logs?.length > 0 && (
            <div style={{ background: '#1E293B', borderRadius: 16, padding: '1.5rem', boxShadow: '0 2px 12px rgba(59,130,246,0.07)' }}>
              <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1.2rem' }}>🕐 {t('status_history')}</h6>
              <div className="timeline">
                {logs.map((log, i) => (
                  <div key={i} className="timeline-item">
                    <div className="timeline-dot" style={{ background: i === logs.length - 1 ? '#27ae60' : '#F5A623' }} />
                    <div style={{ background: '#334155', borderRadius: 10, padding: '10px 14px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#3B82F6', marginBottom: 2, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {log.fromStatus && <><span style={{ color: '#94A3B8' }}>{log.fromStatus}</span><i className="bi bi-arrow-right" style={{ color: '#F5A623' }} /></>}
                        <StatusBadge status={log.toStatus} />
                      </div>
                      {log.note && <div style={{ fontSize: '0.8rem', color: '#F8FAFC', marginTop: 4 }}>{log.note}</div>}
                      <div style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: 4 }}>{new Date(log.changedAt).toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Update Panel */}
        <div className="col-lg-5">
          <div style={{ background: '#1E293B', borderRadius: 16, padding: '1.5rem', boxShadow: '0 2px 12px rgba(59,130,246,0.07)', position: 'sticky', top: 80 }}>
            <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1.2rem' }}>⚙️ {t('update_status')}</h6>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label-wc">Status</label>
              <select className="form-control-wc" value={update.status} onChange={(e) => setUpdate({ ...update, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label-wc">{t('forward_to')} (Department)</label>
              <input className="form-control-wc" placeholder="e.g. PWD Department, Water Board" value={update.forwardedTo} onChange={(e) => setUpdate({ ...update, forwardedTo: e.target.value })} />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label-wc">{t('councillor_note')}</label>
              <textarea className="form-control-wc" rows={4} placeholder="Add internal note or resident-facing message..." value={update.councillorNote} onChange={(e) => setUpdate({ ...update, councillorNote: e.target.value })} style={{ resize: 'vertical' }} />
            </div>
            <button onClick={handleUpdate} disabled={updating} className="btn-gold" style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem' }}>
              {updating ? 'Updating...' : `✅ ${t('update_status')}`}
            </button>
          </div>
        </div>
      </div>
    </CouncillorLayout>
  )
}
