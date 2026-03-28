import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav className="bottom-nav">
      <NavLink to="/resident/dashboard" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <i className="bi bi-house" />
        <span>{t('dashboard')}</span>
      </NavLink>
      <NavLink to="/resident/complaint/new" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <i className="bi bi-plus-circle" />
        <span>{t('submit_complaint')}</span>
      </NavLink>
      <NavLink to="/announcements" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <i className="bi bi-megaphone" />
        <span>{t('announcements')}</span>
      </NavLink>
      <NavLink to="/complaints/public" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <i className="bi bi-map" />
        <span>{t('map_view')}</span>
      </NavLink>
    </nav>
  )
}
