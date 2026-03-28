import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'
import LanguageToggle from './LanguageToggle'

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {onMenuClick && (
          <button onClick={onMenuClick} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#3B82F6' }}>
            <i className="bi bi-list" />
          </button>
        )}
        <span className="topbar-brand">Makkal<span>Pani</span></span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <LanguageToggle />
        {user && (
          <div className="dropdown">
            <button className="btn btn-sm" data-bs-toggle="dropdown" style={{ background: '#3B82F6', color: '#1E293B', borderRadius: 10, padding: '5px 14px', fontSize: '0.82rem', fontWeight: 600, border: 'none' }}>
              <i className="bi bi-person-circle" style={{ marginRight: 6 }} />{user.name?.split(' ')[0]}
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              <li><span className="dropdown-item-text" style={{ fontSize: '0.8rem', color: '#94A3B8' }}>{user.email}</span></li>
              <li><hr className="dropdown-divider" /></li>
              <li><button className="dropdown-item" onClick={handleLogout}><i className="bi bi-box-arrow-right me-2" />{t('logout')}</button></li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
