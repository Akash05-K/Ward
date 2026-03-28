import { useTranslation } from 'react-i18next'

export default function LanguageToggle() {
  const { i18n } = useTranslation()
  const current = i18n.language

  const toggle = () => {
    const next = current === 'en' ? 'ta' : 'en'
    i18n.changeLanguage(next)
    localStorage.setItem('wc_lang', next)
  }

  return (
    <button
      onClick={toggle}
      style={{
        background: 'rgba(245,166,35,0.15)',
        border: '1px solid rgba(245,166,35,0.4)',
        color: '#F5A623',
        borderRadius: 20,
        padding: '4px 14px',
        fontSize: '0.8rem',
        fontWeight: 600,
        cursor: 'pointer',
        fontFamily: 'Inter, sans-serif',
        transition: 'all 0.2s',
      }}
    >
      {current === 'en' ? 'தமிழ்' : 'English'}
    </button>
  )
}
