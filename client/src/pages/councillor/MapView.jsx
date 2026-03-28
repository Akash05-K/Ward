import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../api/axios'
import CouncillorLayout from '../../components/CouncillorLayout'
import MapView from '../../components/MapView'
import StatusBadge from '../../components/StatusBadge'

const STATUSES = ['All', 'New', 'In Review', 'Forwarded', 'In Progress', 'Resolved']

export default function CouncillorMap() {
  const { t } = useTranslation()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    api.get('/api/complaints?limit=200').then((r) => { setComplaints(r.data.complaints); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const filtered = filter === 'All' ? complaints : complaints.filter((c) => c.status === filter)
  const withLocation = filtered.filter((c) => c.location?.lat && c.location?.lng)

  return (
    <CouncillorLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>{t('map_view')}</h4>
          <p style={{ color: '#94A3B8', margin: 0, fontSize: '0.85rem' }}>{withLocation.length} complaints with location data</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {STATUSES.map((s) => (
            <button key={s} onClick={() => setFilter(s)} style={{ padding: '5px 14px', border: 'none', borderRadius: 20, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', background: filter === s ? '#3B82F6' : '#1E293B', color: filter === s ? '#1E293B' : '#94A3B8', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>{s}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ background: '#1E293B', borderRadius: 16, height: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner-border text-secondary" />
        </div>
      ) : (
        <MapView complaints={filtered} height="540px" />
      )}

      {/* Complaint list below map */}
      {withLocation.length === 0 && !loading && (
        <div style={{ textAlign: 'center', marginTop: '2rem', padding: '2rem', background: '#1E293B', borderRadius: 14, color: '#94A3B8' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📍</div>
          <p>No complaints with location data found for this filter.</p>
        </div>
      )}

      {withLocation.length > 0 && (
        <div style={{ marginTop: '1.5rem', background: '#1E293B', borderRadius: 14, padding: '1rem', boxShadow: '0 2px 8px rgba(59,130,246,0.06)', overflowX: 'auto' }}>
          <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1rem' }}>Complaints on Map ({withLocation.length})</h6>
          <table className="wc-table">
            <thead>
              <tr><th>Title</th><th>Category</th><th>Status</th><th>Location</th></tr>
            </thead>
            <tbody>
              {withLocation.slice(0, 20).map((c) => (
                <tr key={c._id}>
                  <td style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.title}</td>
                  <td><span style={{ background: '#334155', color: '#3B82F6', padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 }}>{c.category}</span></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td style={{ fontSize: '0.8rem', color: '#94A3B8' }}>{c.location?.lat?.toFixed(4)}, {c.location?.lng?.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </CouncillorLayout>
  )
}
