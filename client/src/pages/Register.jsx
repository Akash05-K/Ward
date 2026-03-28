import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'
import LanguageToggle from '../components/LanguageToggle'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', ward: 'Ward 7' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')
    try {
      await register(form)
      navigate('/resident/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-wrapper">
      <div className="wave" />
      <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 10 }}><LanguageToggle /></div>

      <div className="auth-card" style={{ maxWidth: 480 }}>
        <div className="auth-logo">
          <i className="bi bi-person-plus" style={{ color: '#F5A623', fontSize: '1.8rem' }} />
        </div>
        <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, textAlign: 'center', color: '#3B82F6', marginBottom: '1.5rem' }}>
          {t('register')} — Makkal Pani
        </h4>

        {error && <div className="alert alert-danger py-2 mb-3" style={{ borderRadius: 10, fontSize: '0.85rem' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label-wc">{t('name')} *</label>
              <input className="form-control-wc" type="text" placeholder="Your full name" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="col-12">
              <label className="form-label-wc">{t('email')} *</label>
              <input className="form-control-wc" type="email" placeholder="you@example.com" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label-wc">{t('phone')}</label>
              <input className="form-control-wc" type="tel" placeholder="9876543210" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label-wc">{t('ward')}</label>
              <select className="form-control-wc" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })}>
                {['Ward 7','Ward 43','Ward 44','Ward 45','Ward 46'].map((w) => <option key={w}>{w}</option>)}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label-wc">{t('password')} *</label>
              <input className="form-control-wc" type="password" placeholder="Min 6 characters" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="btn-gold" style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem', marginTop: '1.5rem' }} disabled={loading}>
            {loading ? 'Creating account...' : t('register')}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '0.85rem', color: '#94A3B8' }}>
          Already registered? <Link to="/login" style={{ color: '#F5A623', fontWeight: 600 }}>{t('login')}</Link>
        </p>
        <p style={{ textAlign: 'center', fontSize: '0.82rem' }}>
          <Link to="/" style={{ color: '#94A3B8' }}>← Back to Home</Link>
        </p>
      </div>
    </div>
  )
}
