import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'
import LanguageToggle from '../components/LanguageToggle'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const user = await login(form.email, form.password)
      navigate(user.role === 'councillor' ? '/councillor/dashboard' : '/resident/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-wrapper">
      <div className="wave" />
      <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 10 }}><LanguageToggle /></div>

      <div className="auth-card">
        <div className="auth-logo">
          <i className="bi bi-building" style={{ color: '#F5A623', fontSize: '1.8rem' }} />
        </div>
        <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, textAlign: 'center', color: '#3B82F6', marginBottom: 4 }}>
          {t('Makkal Pani')}
        </h4>
        <p style={{ textAlign: 'center', color: '#94A3B8', fontSize: '0.85rem', marginBottom: '1.8rem' }}>{t('Makkal Paniye Magesan Pani')}</p>

        {error && <div className="alert alert-danger py-2 mb-3" style={{ borderRadius: 10, fontSize: '0.85rem' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label className="form-label-wc">{t('email')}</label>
            <input className="form-control-wc" type="email" placeholder="you@example.com" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label className="form-label-wc">{t('password')}</label>
            <input className="form-control-wc" type="password" placeholder="••••••••" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button type="submit" className="btn-navy" style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem' }} disabled={loading}>
            {loading ? <><i className="bi bi-arrow-repeat me-2" style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }} />Logging in...</> : t('login')}
          </button>
        </form>

        

        <p style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '0.85rem', color: '#94A3B8' }}>
          Don't have an account? <Link to="/register" style={{ color: '#F5A623', fontWeight: 600 }}>{t('register')}</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.82rem' }}>
          <Link to="/" style={{ color: '#94A3B8' }}>← Back to Home</Link>
        </p>
      </div>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}
