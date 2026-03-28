import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../api/axios'
import CouncillorLayout from '../../components/CouncillorLayout'
import AnnouncementCard from '../../components/AnnouncementCard'
import { useToast } from '../../components/ToastNotification'

const CATEGORIES = ['General', 'Road Work', 'Water Supply', 'Event', 'Alert', 'Other']

const emptyForm = { title: '', body: '', category: 'General', language: 'both' }

export default function CouncillorAnnouncements() {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)

  const fetch = () => {
    api.get('/api/announcements').then((r) => { setAnnouncements(r.data); setLoading(false) }).catch(() => setLoading(false))
  }

  useEffect(() => { fetch() }, [])

  const handleSubmit = async () => {
    if (!form.title || !form.body) { showToast('Title and body required', 'error'); return }
    setSaving(true)
    try {
      if (editId) {
        await api.patch(`/api/announcements/${editId}`, form)
        showToast('Announcement updated!', 'success')
      } else {
        await api.post('/api/announcements', form)
        showToast('Announcement created!', 'success')
      }
      setShowForm(false); setForm(emptyForm); setEditId(null)
      fetch()
    } catch (err) { showToast(err.response?.data?.message || 'Save failed', 'error') }
    finally { setSaving(false) }
  }

  const handleEdit = (ann) => { setEditId(ann._id); setForm({ title: ann.title, body: ann.body, category: ann.category, language: ann.language }); setShowForm(true) }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return
    try { await api.delete(`/api/announcements/${id}`); showToast('Deleted', 'success'); fetch() }
    catch { showToast('Delete failed', 'error') }
  }

  return (
    <CouncillorLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h4 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>{t('announcements')}</h4>
          <p style={{ color: '#94A3B8', margin: 0, fontSize: '0.85rem' }}>Manage ward announcements</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm(emptyForm) }} className="btn-gold" style={{ padding: '8px 20px', fontSize: '0.88rem' }}>
          <i className={`bi bi-${showForm ? 'x' : 'plus'} me-1`} />{showForm ? 'Cancel' : t('create_announcement')}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="page-enter" style={{ background: '#1E293B', borderRadius: 16, padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 12px rgba(59,130,246,0.08)', border: '2px solid rgba(245,166,35,0.3)' }}>
          <h6 style={{ fontFamily: 'Poppins', fontWeight: 700, marginBottom: '1.2rem', color: '#3B82F6' }}>
            {editId ? '✏️ Edit Announcement' : '📢 New Announcement'}
          </h6>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label-wc">{t('announcement_title')} *</label>
              <input className="form-control-wc" placeholder="Enter announcement title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label-wc">{t('category')}</label>
              <select className="form-control-wc" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label-wc">Language</label>
              <select className="form-control-wc" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                <option value="both">English + தமிழ்</option>
                <option value="en">English Only</option>
                <option value="ta">தமிழ் Only</option>
              </select>
            </div>
            <div className="col-12">
              <label className="form-label-wc">{t('announcement_body')} *</label>
              <textarea className="form-control-wc" rows={5} placeholder="Write the announcement content..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} style={{ resize: 'vertical' }} />
            </div>
            <div className="col-12">
              <button onClick={handleSubmit} disabled={saving} className="btn-navy" style={{ padding: '0.65rem 2rem', marginRight: 10 }}>
                {saving ? 'Saving...' : editId ? 'Update' : 'Publish'}
              </button>
              <button onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm) }} style={{ padding: '0.65rem 1.5rem', border: '2px solid #dee2e6', borderRadius: 10, background: '#1E293B', cursor: 'pointer', fontWeight: 600 }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner-border text-secondary" /></div>
      ) : announcements.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#94A3B8' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📢</div>
          <p>{t('no_announcements')}</p>
        </div>
      ) : (
        announcements.map((ann) => (
          <div key={ann._id} style={{ position: 'relative' }}>
            <AnnouncementCard ann={ann} />
            <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
              <button onClick={() => handleEdit(ann)} style={{ background: '#334155', border: 'none', color: '#3B82F6', padding: '4px 10px', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                <i className="bi bi-pencil" />
              </button>
              <button onClick={() => handleDelete(ann._id)} style={{ background: '#7F1D1D', border: 'none', color: '#e74c3c', padding: '4px 10px', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                <i className="bi bi-trash" />
              </button>
            </div>
          </div>
        ))
      )}
    </CouncillorLayout>
  )
}
