import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'
import LanguageToggle from './LanguageToggle'

const links = [
  { to: '/councillor/dashboard', icon: 'bi-speedometer2', label: 'dashboard' },
  { to: '/councillor/complaints', icon: 'bi-clipboard-check', label: 'complaints' },
  { to: '/councillor/announcements', icon: 'bi-megaphone', label: 'announcements' },
  { to: '/councillor/map', icon: 'bi-map', label: 'map_view' },
  { to: '/councillor/profile', icon: 'bi-person-badge', label: 'profile' },
]

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg,#F5A623,#d4891a)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="bi bi-building" style={{ color: '#3B82F6', fontSize: '1.1rem' }} />
          </div>
          <h5>Makkal Pani</h5>
        </div>
        <small>{user?.ward || 'Ward 7'}</small>
      </div>

      <nav className="sidebar-nav">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <i className={`bi ${l.icon}`} />
            {t(l.label)}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ marginBottom: 12 }}>
          <LanguageToggle />
        </div>
        <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', marginBottom: 12 }}>
          <i className="bi bi-person-circle" style={{ marginRight: 6 }} />
          {user?.name}
        </div>
        <button onClick={handleLogout} className="btn-gold" style={{ width: '100%', fontSize: '0.85rem', padding: '0.5rem' }}>
          <i className="bi bi-box-arrow-right" style={{ marginRight: 6 }} />
          {t('logout')}
        </button>
      </div>
    </div>
  )
}
