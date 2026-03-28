import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import CouncillorLayout from '../../components/CouncillorLayout'
import { useToast } from '../../components/ToastNotification'

export default function CouncillorProfile() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [publicData, setPublicData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    api.get('/api/profile/public').then((r) => { setPublicData(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const downloadPDF = async () => {
    setDownloading(true)
    try {
      const res = await api.get('/api/profile/report/pdf', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `MakkalPani-Report-${new Date().toISOString().slice(0, 10)}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
      showToast('PDF downloaded!', 'success')
    } catch { showToast('PDF generation failed', 'error') }
    finally { setDownloading(false) }
  }

  return (
    <CouncillorLayout>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1.5rem' }}>{t('profile')}</h4>

        {/* Profile Card */}
        <div style={{ background: 'linear-gradient(135deg, #3B82F6, #1A1A1A)', borderRadius: 20, padding: '2rem', marginBottom: '1.5rem', color: '#1E293B', display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ width: 80, height: 80, background: 'linear-gradient(135deg, #F5A623, #d4891a)', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', flexShrink: 0 }}>
            🏛️
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontFamily: 'Poppins', fontWeight: 800, margin: '0 0 4px', color: '#F5A623' }}>{user?.name}</h4>
            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>{user?.ward || 'Ward 7'} Councillor</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.82rem', marginTop: 4 }}>{user?.email||'akashtcr65@gmail.com'} · {user?.phone||'8610102264'}</div>
          </div>
          <button onClick={downloadPDF} disabled={downloading} className="btn-gold" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', flexShrink: 0 }}>
            {downloading ? <><div className="spinner-border spinner-border-sm" style={{ width: 16, height: 16, borderWidth: 2 }} /> Generating...</> : <><i className="bi bi-file-earmark-pdf" /> {t('download_report')}</>}
          </button>
        </div>

        {/* Public Stats */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner-border text-secondary" /></div>
        ) : publicData && (
          <>
            <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1rem' }}>📊 {t('public_profile')} Preview</h6>
            <div className="row g-3 mb-4">
              {[
                { label: t('total_complaints'), value: publicData.stats.total, icon: '📋', color: '#3B82F6' },
                { label: t('resolved'), value: publicData.stats.resolved, icon: '✅', color: '#27ae60' },
                { label: t('resolution_rate'), value: `${publicData.stats.resolutionRate}%`, icon: '📈', color: '#F5A623' },
              ].map((s) => (
                <div key={s.label} className="col-md-4">
                  <div style={{ background: '#1E293B', borderRadius: 14, padding: '1.5rem', textAlign: 'center', boxShadow: '0 2px 8px rgba(59,130,246,0.07)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
                    <div style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '2rem', color: s.color }}>{s.value}</div>
                    <div style={{ color: '#94A3B8', fontSize: '0.82rem', fontWeight: 500 }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Category Breakdown */}
            {publicData.byCategory?.length > 0 && (
              <div style={{ background: '#1E293B', borderRadius: 16, padding: '1.5rem', boxShadow: '0 2px 8px rgba(59,130,246,0.07)', marginBottom: '1.5rem' }}>
                <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1rem' }}>Complaints by Category</h6>
                {publicData.byCategory.map((c) => {
                  const pct = publicData.stats.total > 0 ? (c.count / publicData.stats.total * 100).toFixed(0) : 0
                  return (
                    <div key={c._id} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#3B82F6' }}>{c._id || 'Other'}</span>
                        <span style={{ fontSize: '0.82rem', color: '#94A3B8' }}>{c.count}</span>
                      </div>
                      <div style={{ height: 8, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #3B82F6, #F5A623)', borderRadius: 4, transition: 'width 0.5s ease' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}

        {/* PDF Info */}
        <div style={{ background: '#fff8ec', border: '1px solid rgba(245,166,35,0.3)', borderRadius: 14, padding: '1.2rem 1.5rem' }}>
          <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '0.5rem' }}>📄 PDF Report Contents</h6>
          <ul style={{ color: '#94A3B8', fontSize: '0.85rem', margin: 0, paddingLeft: '1.2rem', lineHeight: 2 }}>
            <li>Councillor information and ward details</li>
            <li>Total complaints, resolved, pending counts</li>
            <li>Resolution rate percentage</li>
            <li>Complaints breakdown by category (table)</li>
            <li>Month-wise statistics (table)</li>
            <li>Recent ward announcements</li>
          </ul>
        </div>
      </div>
    </CouncillorLayout>
  )
}
