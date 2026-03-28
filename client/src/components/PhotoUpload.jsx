import { useState, useRef } from 'react'
import api from '../api/axios'

export default function PhotoUpload({ onUpload, maxPhotos = 3 }) {
  const [uploading, setUploading] = useState(false)
  const [previews, setPreviews] = useState([])
  const inputRef = useRef()

  const handleFile = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    if (previews.length + files.length > maxPhotos) {
      alert(`Max ${maxPhotos} photos allowed`)
      return
    }
    setUploading(true)
    try {
      const urls = []
      for (const file of files) {
        const formData = new FormData()
        formData.append('image', file)
        const res = await api.post('/api/upload/image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        urls.push(res.data.url)
        setPreviews((prev) => [...prev, { url: res.data.url, name: file.name }])
      }
      onUpload(urls)
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message))
    } finally {
      setUploading(false)
    }
  }

  const removePhoto = (idx) => {
    const updated = previews.filter((_, i) => i !== idx)
    setPreviews(updated)
    onUpload(updated.map((p) => p.url))
  }

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
        {previews.map((p, i) => (
          <div key={i} style={{ position: 'relative', width: 90, height: 90 }}>
            <img src={p.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10, border: '2px solid #e9ecef' }} />
            <button onClick={() => removePhoto(i)} style={{ position: 'absolute', top: -6, right: -6, background: '#e74c3c', color: '#1E293B', border: 'none', borderRadius: '50%', width: 22, height: 22, fontSize: '0.7rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="bi bi-x" />
            </button>
          </div>
        ))}
        {previews.length < maxPhotos && (
          <button onClick={() => inputRef.current?.click()} disabled={uploading} style={{ width: 90, height: 90, border: '2px dashed #dee2e6', borderRadius: 10, background: '#334155', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: '0.72rem', gap: 4 }}>
            {uploading ? <i className="bi bi-arrow-repeat" style={{ fontSize: '1.4rem', animation: 'spin 1s linear infinite' }} /> : <><i className="bi bi-camera" style={{ fontSize: '1.4rem' }} /><span>Add Photo</span></>}
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleFile} />
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
