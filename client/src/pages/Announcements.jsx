import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api/axios'
import AnnouncementCard from '../components/AnnouncementCard'
import Topbar from '../components/Topbar'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'

export default function Announcements() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/announcements').then((r) => { setAnnouncements(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#0F172A', paddingBottom: user?.role === 'resident' ? '90px' : '0' }}>
      <Topbar />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>📢 {t('announcements')}</h4>
            <p style={{ color: '#94A3B8', margin: 0, fontSize: '0.85rem' }}>Ward news and updates from your councillor</p>
          </div>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: '0.85rem', color: '#94A3B8', cursor: 'pointer' }}>← Back</button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}><div className="spinner-border text-secondary" role="status" /></div>
        ) : announcements.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#94A3B8' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📢</div>
            <p>{t('no_announcements')}</p>
          </div>
        ) : (
          announcements.map((a) => <AnnouncementCard key={a._id} ann={a} />)
        )}
      </div>
      {user?.role === 'resident' && <BottomNav />}
    </div>
  )
}
