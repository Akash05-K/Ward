import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api/axios'
import ComplaintCard from '../components/ComplaintCard'
import MapView from '../components/MapView'
import Topbar from '../components/Topbar'
import SkeletonLoader from '../components/SkeletonLoader'

const CATEGORIES = ['All', 'Roads', 'Water', 'Drainage', 'Electricity', 'Sanitation', 'Street Lights', 'Parks', 'Other']
const STATUSES = ['All', 'New', 'In Review', 'Forwarded', 'In Progress', 'Resolved']

export default function PublicComplaints() {
  const { t } = useTranslation()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list')
  const [filters, setFilters] = useState({ category: 'All', status: 'All', sort: '-createdAt' })

  const fetchComplaints = () => {
    setLoading(true)
    const params = new URLSearchParams({ limit: 50, sort: filters.sort })
    if (filters.category !== 'All') params.set('category', filters.category)
    if (filters.status !== 'All') params.set('status', filters.status)
    api.get(`/api/complaints?${params}`).then((r) => { setComplaints(r.data.complaints); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { fetchComplaints() }, [filters])

  return (
    <div style={{ minHeight: '100vh', background: '#0F172A' }}>
      <Topbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>📋 Public Complaints</h4>
            <p style={{ color: '#94A3B8', margin: 0, fontSize: '0.85rem' }}>{complaints.length} complaints found</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setView('list')} className={view === 'list' ? 'btn-navy' : ''} style={{ padding: '6px 14px', border: '2px solid #3B82F6', borderRadius: 10, cursor: 'pointer', background: view === 'list' ? '#3B82F6' : '#1E293B', color: view === 'list' ? '#1E293B' : '#3B82F6', fontWeight: 600, fontSize: '0.85rem' }}>
              <i className="bi bi-list-ul me-1" /> List
            </button>
            <button onClick={() => setView('map')} style={{ padding: '6px 14px', border: '2px solid #3B82F6', borderRadius: 10, cursor: 'pointer', background: view === 'map' ? '#3B82F6' : '#1E293B', color: view === 'map' ? '#1E293B' : '#3B82F6', fontWeight: 600, fontSize: '0.85rem' }}>
              <i className="bi bi-map me-1" /> Map
            </button>
          </div>
        </div>

        {/* Filters */}
        <div style={{ background: '#1E293B', borderRadius: 14, padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', boxShadow: '0 2px 8px rgba(59,130,246,0.06)' }}>
          <select className="form-control-wc" style={{ flex: '1 1 150px', padding: '6px 10px' }} value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="form-control-wc" style={{ flex: '1 1 150px', padding: '6px 10px' }} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="form-control-wc" style={{ flex: '1 1 150px', padding: '6px 10px' }} value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="-createdAt">Newest First</option>
            <option value="createdAt">Oldest First</option>
            <option value="-upvoteCount">Most Upvoted</option>
          </select>
        </div>

        {view === 'map' ? (
          <MapView complaints={complaints} height="500px" />
        ) : (
          <>
            {loading ? <SkeletonLoader count={6} /> : complaints.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem', color: '#94A3B8' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
                <p>{t('no_complaints')}</p>
              </div>
            ) : (
              <div className="row g-3">
                {complaints.map((c) => (
                  <div key={c._id} className="col-md-6">
                    <ComplaintCard complaint={c} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
