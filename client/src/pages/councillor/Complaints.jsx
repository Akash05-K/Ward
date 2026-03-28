import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../../api/axios'
import CouncillorLayout from '../../components/CouncillorLayout'
import StatusBadge from '../../components/StatusBadge'
import SkeletonLoader from '../../components/SkeletonLoader'

const CATEGORIES = ['All', 'Roads', 'Water', 'Drainage', 'Electricity', 'Sanitation', 'Street Lights', 'Parks', 'Other']
const STATUSES = ['All', 'New', 'In Review', 'Forwarded', 'In Progress', 'Resolved']

export default function CouncillorComplaints() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ category: 'All', status: 'All', sort: '-createdAt', page: 1 })
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')

  const fetchComplaints = () => {
    setLoading(true)
    const params = new URLSearchParams({ limit: 20, sort: filters.sort, page: filters.page })
    if (filters.category !== 'All') params.set('category', filters.category)
    if (filters.status !== 'All') params.set('status', filters.status)
    api.get(`/api/complaints?${params}`).then((r) => {
      setComplaints(r.data.complaints); setTotal(r.data.total); setLoading(false)
    }).catch(() => setLoading(false))
  }

  useEffect(() => { fetchComplaints() }, [filters])

  const filtered = search ? complaints.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())) : complaints

  return (
    <CouncillorLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>{t('complaints')}</h4>
          <p style={{ color: '#94A3B8', margin: 0, fontSize: '0.85rem' }}>{total} total complaints</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div style={{ background: '#1E293B', borderRadius: 14, padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', gap: 10, flexWrap: 'wrap', boxShadow: '0 2px 8px rgba(59,130,246,0.06)' }}>
        <input className="form-control-wc" style={{ flex: '2 1 200px', padding: '6px 12px' }} placeholder="🔍 Search complaints..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="form-control-wc" style={{ flex: '1 1 140px', padding: '6px 10px' }} value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="form-control-wc" style={{ flex: '1 1 140px', padding: '6px 10px' }} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="form-control-wc" style={{ flex: '1 1 140px', padding: '6px 10px' }} value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: 1 })}>
          <option value="-createdAt">Newest First</option>
          <option value="createdAt">Oldest First</option>
          <option value="-upvoteCount">Most Upvoted</option>
        </select>
      </div>

      {/* Table */}
      {loading ? <SkeletonLoader count={5} /> : (
        <div style={{ background: '#1E293B', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 8px rgba(59,130,246,0.07)', overflowX: 'auto' }}>
          <table className="wc-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Resident</th>
                <th>Status</th>
                <th>👍</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}>No complaints found</td></tr>
              ) : filtered.map((c) => (
                <tr key={c._id} onClick={() => navigate(`/councillor/complaints/${c._id}`)} style={{ cursor: 'pointer' }}>
                  <td style={{ maxWidth: 220 }}>
                    <div style={{ fontWeight: 600, color: '#3B82F6', fontSize: '0.88rem' }}>{c.title}</div>
                    <div style={{ color: '#94A3B8', fontSize: '0.75rem' }}>{c.description?.substring(0, 50)}...</div>
                  </td>
                  <td><span style={{ background: '#334155', color: '#3B82F6', padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 }}>{c.category}</span></td>
                  <td style={{ fontSize: '0.85rem', color: '#F8FAFC' }}>{c.residentId?.name || '—'}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td style={{ fontSize: '0.88rem', color: '#94A3B8' }}>{c.upvoteCount}</td>
                  <td style={{ fontSize: '0.8rem', color: '#94A3B8', whiteSpace: 'nowrap' }}>{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {total > 20 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: '1.5rem' }}>
          <button onClick={() => setFilters({ ...filters, page: Math.max(1, filters.page - 1) })} disabled={filters.page === 1} className="btn-navy" style={{ padding: '6px 16px', fontSize: '0.85rem', opacity: filters.page === 1 ? 0.5 : 1 }}>← Prev</button>
          <span style={{ padding: '6px 14px', background: '#1E293B', borderRadius: 8, fontSize: '0.85rem', fontWeight: 600, border: '1px solid #dee2e6' }}>Page {filters.page}</span>
          <button onClick={() => setFilters({ ...filters, page: filters.page + 1 })} disabled={filtered.length < 20} className="btn-navy" style={{ padding: '6px 16px', fontSize: '0.85rem', opacity: filtered.length < 20 ? 0.5 : 1 }}>Next →</button>
        </div>
      )}
    </CouncillorLayout>
  )
}
