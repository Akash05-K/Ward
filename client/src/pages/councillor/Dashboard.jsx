import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import CouncillorLayout from '../../components/CouncillorLayout'
import ComplaintCard from '../../components/ComplaintCard'
import { SkeletonStat } from '../../components/SkeletonLoader'
import {
  Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, Tooltip, Legend
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend)

const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function CouncillorDashboard() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const [stats, setStats] = useState(null)
  const [byCategory, setByCategory] = useState([])
  const [byMonth, setByMonth] = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/dashboard/stats'),
      api.get('/api/dashboard/by-category'),
      api.get('/api/dashboard/by-month'),
      api.get('/api/complaints?sort=-createdAt&limit=6'),
    ]).then(([s, c, m, r]) => {
      setStats(s.data); setByCategory(c.data); setByMonth(m.data); setRecent(r.data.complaints)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const statCards = stats ? [
    { label: t('total_complaints'), value: stats.total, color: '#3B82F6', bg: 'rgba(59,130,246,0.08)', icon: 'bi-clipboard-data' },
    { label: t('resolved'), value: stats.resolved, color: '#27ae60', bg: '#e9f7ef', icon: 'bi-check-circle' },
    { label: t('pending'), value: stats.pending, color: '#e67e22', bg: '#fef0e7', icon: 'bi-hourglass-split' },
    { label: t('resolution_rate'), value: `${stats.resolutionRate}%`, color: '#F5A623', bg: '#fff8ec', icon: 'bi-graph-up' },
  ] : []

  const doughnutData = {
    labels: byCategory.map((c) => c._id || 'Other'),
    datasets: [{ data: byCategory.map((c) => c.count), backgroundColor: ['#3B82F6','#F5A623','#27ae60','#e74c3c','#3498db','#8e44ad','#e67e22','#7f8c8d'], borderWidth: 2, borderColor: '#1E293B' }],
  }

  const barData = {
    labels: byMonth.map((m) => `${monthNames[m._id.month - 1]} ${m._id.year}`),
    datasets: [
      { label: 'Total', data: byMonth.map((m) => m.total), backgroundColor: 'rgba(59,130,246,0.8)', borderRadius: 6 },
      { label: 'Resolved', data: byMonth.map((m) => m.resolved), backgroundColor: 'rgba(39,174,96,0.8)', borderRadius: 6 },
    ],
  }

  return (
    <CouncillorLayout>
      <div style={{ marginBottom: '1.5rem' }}>
        <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>
          {t('dashboard')} 👋
        </h4>
        <p style={{ color: '#94A3B8', margin: 0, fontSize: '0.85rem' }}>Welcome back, {user?.name}</p>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {loading ? [1,2,3,4].map((i) => <div key={i} className="col-6 col-xl-3"><SkeletonStat /></div>) :
        statCards.map((s) => (
          <div key={s.label} className="col-6 col-xl-3">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: s.bg }}>
                <i className={`bi ${s.icon}`} style={{ color: s.color }} />
              </div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Status Breakdown */}
      {stats && (
        <div className="row g-3 mb-4">
          {[
            { label: 'New', value: stats.newCount, color: '#e74c3c' },
            { label: 'In Review', value: stats.inReview, color: '#f1c40f' },
            { label: 'Forwarded', value: stats.forwarded, color: '#3498db' },
            { label: 'In Progress', value: stats.inProgress, color: '#e67e22' },
          ].map((s) => (
            <div key={s.label} className="col-6 col-md-3">
              <div style={{ background: '#1E293B', borderRadius: 12, padding: '1rem', borderLeft: `4px solid ${s.color}`, boxShadow: '0 2px 8px rgba(59,130,246,0.06)' }}>
                <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '1.6rem', color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '0.8rem', color: '#94A3B8', fontWeight: 500 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      {!loading && (
        <div className="row g-4 mb-4">
          <div className="col-lg-5">
            <div className="stat-card" style={{ height: '100%' }}>
              <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, marginBottom: '1.5rem', color: '#3B82F6' }}>By Category</h6>
              {byCategory.length > 0 ? (
                <Doughnut data={doughnutData} options={{ plugins: { legend: { position: 'bottom', labels: { font: { size: 11 } } } }, cutout: '60%' }} />
              ) : <p style={{ color: '#94A3B8', textAlign: 'center' }}>No data</p>}
            </div>
          </div>
          <div className="col-lg-7">
            <div className="stat-card" style={{ height: '100%' }}>
              <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, marginBottom: '1.5rem', color: '#3B82F6' }}>Monthly Trend</h6>
              {byMonth.length > 0 ? (
                <Bar data={barData} options={{ responsive: true, plugins: { legend: { position: 'top' } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: '#f0f0f0' } } } }} />
              ) : <p style={{ color: '#94A3B8', textAlign: 'center' }}>No data yet</p>}
            </div>
          </div>
        </div>
      )}

      {/* Recent Complaints */}
      <div>
        <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1rem' }}>Recent Complaints</h6>
        <div className="row g-3">
          {recent.map((c) => <div key={c._id} className="col-md-6"><ComplaintCard complaint={c} /></div>)}
        </div>
      </div>
    </CouncillorLayout>
  )
}
