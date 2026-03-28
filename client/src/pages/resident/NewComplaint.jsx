import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../../api/axios'
import ResidentLayout from '../../components/ResidentLayout'
import PhotoUpload from '../../components/PhotoUpload'
import { useToast } from '../../components/ToastNotification'

const CATEGORIES = ['Roads', 'Water', 'Drainage', 'Electricity', 'Sanitation', 'Street Lights', 'Parks', 'Other']

export default function NewComplaint() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)

  const [form, setForm] = useState({ title: '', description: '', category: 'Roads' })
  const [photoUrls, setPhotoUrls] = useState([])
  const [location, setLocation] = useState(null)
  const [gettingLoc, setGettingLoc] = useState(false)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)

  useEffect(() => {
    if (step === 3) initMap()
  }, [step])

  const initMap = () => {
    if (typeof window === 'undefined' || mapInstanceRef.current) return
    const L = window.L
    if (!L) return
    const map = L.map(mapRef.current).setView([11.0168, 76.9558], 13)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map)
    map.on('click', (e) => {
      const { lat, lng } = e.latlng
      if (markerRef.current) markerRef.current.remove()
      markerRef.current = L.marker([lat, lng]).addTo(map)
      setLocation({ lat, lng, address: `${lat.toFixed(4)}, ${lng.toFixed(4)}` })
    })
    mapInstanceRef.current = map
    if (location?.lat) {
      markerRef.current = L.marker([location.lat, location.lng]).addTo(map)
      map.setView([location.lat, location.lng], 15)
    }
  }

  const getGPS = () => {
    setGettingLoc(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        setLocation({ lat, lng, address: `${lat.toFixed(4)}, ${lng.toFixed(4)}` })
        if (mapInstanceRef.current && window.L) {
          if (markerRef.current) markerRef.current.remove()
          markerRef.current = window.L.marker([lat, lng]).addTo(mapInstanceRef.current)
          mapInstanceRef.current.setView([lat, lng], 16)
        }
        setGettingLoc(false)
      },
      () => { showToast('Could not get location', 'error'); setGettingLoc(false) }
    )
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await api.post('/api/complaints', { ...form, photoUrls, location })
      showToast(t('complaint_submitted'), 'success')
      navigate('/resident/dashboard')
    } catch (err) {
      showToast(err.response?.data?.message || 'Submit failed', 'error')
    } finally { setLoading(false) }
  }

  return (
    <ResidentLayout>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h5 style={{ fontFamily: 'Poppins', fontWeight: 700, color: '#3B82F6', margin: 0 }}>📝 {t('new_complaint')}</h5>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '0.85rem' }}>
          ← {t('back')}
        </button>
      </div>

      {/* Step Indicator */}
      <div style={{ display: 'flex', gap: 4, marginBottom: '2rem' }}>
        {['Details', 'Photos', 'Location'].map((s, i) => (
          <div key={s} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ height: 4, background: step > i ? '#3B82F6' : step === i + 1 ? '#F5A623' : '#dee2e6', borderRadius: 4, marginBottom: 6, transition: 'all 0.3s' }} />
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: step === i + 1 ? '#3B82F6' : '#94A3B8' }}>{`${i + 1}. ${s}`}</span>
          </div>
        ))}
      </div>

      <div style={{ background: '#1E293B', borderRadius: 16, padding: '1.5rem', boxShadow: '0 2px 12px rgba(59,130,246,0.07)' }}>
        {/* Step 1: Details */}
        {step === 1 && (
          <div className="page-enter">
            <div style={{ marginBottom: '1.2rem' }}>
              <label className="form-label-wc">{t('complaint_title')} *</label>
              <input className="form-control-wc" placeholder="e.g. Pothole near main road entrance" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div style={{ marginBottom: '1.2rem' }}>
              <label className="form-label-wc">{t('category')} *</label>
              <select className="form-control-wc" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label-wc">{t('description')} *</label>
              <textarea className="form-control-wc" rows={5} placeholder="Describe the issue in detail..." value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
            </div>
            <button className="btn-gold" style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem' }}
              onClick={() => { if (!form.title || !form.description) { showToast('Please fill all required fields', 'error'); return; } setStep(2) }}>
              Next: Add Photos →
            </button>
          </div>
        )}

        {/* Step 2: Photos */}
        {step === 2 && (
          <div className="page-enter">
            <h6 style={{ fontFamily: 'Poppins', fontWeight: 600, marginBottom: '0.5rem' }}>📸 {t('photo')}</h6>
            <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Add up to 3 photos of the issue (optional but helpful)
            </p>
            <PhotoUpload onUpload={(urls) => setPhotoUrls((prev) => [...new Set([...prev, ...urls])])} maxPhotos={3} />
            <div style={{ display: 'flex', gap: 10, marginTop: '2rem' }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, padding: '0.7rem', border: '2px solid #dee2e6', borderRadius: 10, background: '#1E293B', cursor: 'pointer', fontWeight: 600 }}>← Back</button>
              <button onClick={() => setStep(3)} className="btn-gold" style={{ flex: 2, padding: '0.7rem', fontSize: '0.95rem' }}>Next: Add Location →</button>
            </div>
          </div>
        )}

        {/* Step 3: Location */}
        {step === 3 && (
          <div className="page-enter">
            <h6 style={{ fontFamily: 'Poppins', fontWeight: 600, marginBottom: '0.5rem' }}>📍 {t('location')}</h6>
            <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Click on the map, use GPS, or enter address manually below.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
              <button onClick={getGPS} disabled={gettingLoc} className="btn-navy" style={{ flex: 1, fontSize: '0.85rem', padding: '7px 18px' }}>
                <i className="bi bi-geo-alt me-2" />{gettingLoc ? t('getting_location') : t('use_my_location')}
              </button>
            </div>
            
            <div style={{ marginBottom: '1.2rem' }}>
              <label className="form-label-wc">Manual Address (Optional)</label>
              <input 
                type="text"
                className="form-control-wc"
                placeholder="Type your street or landmark..."
                value={location?.address && !location.address.match(/^[\d.-]+,\s*[\d.-]+$/) ? location.address : ''}
                onChange={(e) => setLocation({ ...location, address: e.target.value })}
              />
            </div>

            {location && location.lat && (
               <div style={{ background: '#334155', borderRadius: 8, padding: '6px 12px', fontSize: '0.8rem', color: '#3B82F6', marginBottom: 10 }}>
                 📍 Coordinates: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
               </div>
            )}
            
            <div ref={mapRef} style={{ height: 280, borderRadius: 12, marginBottom: '1.5rem', border: '2px solid #e9ecef' }} />
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setStep(2)} style={{ flex: 1, padding: '0.7rem', border: '2px solid #dee2e6', borderRadius: 10, background: '#1E293B', cursor: 'pointer', fontWeight: 600 }}>← Back</button>
              <button onClick={handleSubmit} className="btn-gold" style={{ flex: 2, padding: '0.7rem', fontSize: '0.95rem' }} disabled={loading}>
                {loading ? 'Submitting...' : `✅ ${t('submit')}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </ResidentLayout>
  )
}
