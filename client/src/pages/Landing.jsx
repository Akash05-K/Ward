import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api/axios'
import AnnouncementCard from '../components/AnnouncementCard'
import MapView from '../components/MapView'
import LanguageToggle from '../components/LanguageToggle'

export default function Landing() {
  const { t } = useTranslation()
  const [announcements, setAnnouncements] = useState([])
  const [complaints, setComplaints] = useState([])
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/api/announcements').then((r) => setAnnouncements(r.data.slice(0, 3))).catch(() => {})
    api.get('/api/complaints?limit=50').then((r) => setComplaints(r.data.complaints)).catch(() => {})
    api.get('/api/profile/public').then((r) => setStats(r.data.stats)).catch(() => {})
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#0F172A' }}>
      {/* Nav */}
      <nav className="landing-nav">
        <span className="brand">🏛️ Makkal Pani</span>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <LanguageToggle />
          <Link to="/login" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}>{t('login')}</Link>
          <Link to="/register" className="btn-gold" style={{ padding: '6px 18px', fontSize: '0.85rem', borderRadius: 8, textDecoration: 'none' }}>{t('register')}</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="landing-hero">
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div style={{ display: 'inline-block', background: 'rgba(245,166,35,0.15)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: 20, padding: '4px 16px', fontSize: '0.8rem', color: '#F5A623', marginBottom: '1.5rem', fontWeight: 600 }}>
            Ward 7 · Tiruchendur Municipality
          </div>
          <h1>Your Voice in <span>Local Governance</span></h1>
          <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.75)', marginBottom: '2rem', lineHeight: 1.7 }}>
            Report civic issues, track resolutions, and stay connected with your ward councillor — all in one place.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-gold" style={{ padding: '12px 32px', fontSize: '1rem', borderRadius: 12, textDecoration: 'none' }}>
              Submit a Complaint →
            </Link>
            <Link to="/complaints/public" style={{ padding: '12px 32px', fontSize: '1rem', background: 'rgba(255,255,255,0.1)', color: '#1E293B', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 12, textDecoration: 'none', fontWeight: 600 }}>
              View All Complaints
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      {stats && (
        <div style={{ background: '#1E293B', padding: '2rem', borderBottom: '1px solid #e9ecef' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap', textAlign: 'center' }}>
            {[
              { label: 'Total Complaints', value: stats.total, icon: '📋' },
              { label: 'Resolved', value: stats.resolved, icon: '✅' },
              { label: 'Resolution Rate', value: `${stats.resolutionRate}%`, icon: '📊' },
            ].map((s) => (
              <div key={s.label}>
                <div style={{ fontSize: '2rem', marginBottom: 2 }}>{s.icon}</div>
                <div style={{ fontFamily: 'Poppins', fontSize: '2rem', fontWeight: 800, color: '#3B82F6' }}>{s.value}</div>
                <div style={{ color: '#94A3B8', fontSize: '0.85rem', fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <div className="row g-4">
          {/* Map */}
          <div className="col-lg-7">
            <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '1rem' }}>
              📍 Live Complaint Map
            </h4>
            <MapView complaints={complaints} height="380px" />
          </div>

          {/* Announcements */}
          <div className="col-lg-5">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>📢 {t('announcements')}</h4>
              <Link to="/announcements" style={{ fontSize: '0.82rem', color: '#F5A623', fontWeight: 600, textDecoration: 'none' }}>View all →</Link>
            </div>
            {announcements.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94A3B8' }}>No announcements yet</div>
            ) : announcements.map((a) => <AnnouncementCard key={a._id} ann={a} />)}
          </div>
        </div>

        {/* How it Works */}
        <div style={{ marginTop: '4rem', textAlign: 'center' }}>
          <h3 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '0.5rem' }}>How It Works</h3>
          <p style={{ color: '#94A3B8', marginBottom: '2.5rem' }}>Simple, transparent, effective civic governance</p>
          <div className="row g-4">
            {[
              { icon: '📝', step: '01', title: 'Register & Report', desc: 'Create your account and submit complaints with photos and GPS location.' },
              { icon: '🔍', step: '02', title: 'Track Progress', desc: 'Get real-time status updates as your complaint moves through the system.' },
              { icon: '✅', step: '03', title: 'See Resolution', desc: 'Councillor resolves issues and posts updates for the entire ward.' },
            ].map((item) => (
              <div key={item.step} className="col-md-4">
                <div style={{ background: '#1E293B', borderRadius: 16, padding: '2rem', height: '100%', boxShadow: '0 2px 12px rgba(59,130,246,0.07)' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{item.icon}</div>
                  <div style={{ color: '#F5A623', fontWeight: 700, fontSize: '0.8rem', marginBottom: '0.5rem' }}>STEP {item.step}</div>
                  <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', marginBottom: '0.75rem' }}>{item.title}</h6>
                  <p style={{ color: '#94A3B8', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{ background: '#3B82F6', color: 'rgba(255,255,255,0.6)', textAlign: 'center', padding: '2rem', marginTop: '2rem', fontSize: '0.85rem' }}>
        <div style={{ color: '#F5A623', fontFamily: 'Poppins', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>🏛️ Makkal Pani</div>
        Empowering Local Governance · Ward 7, Tiruchendur Municipality
        <div style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>Built with Heart for civic transparency</div>
      </footer>
    </div>
  )
}
