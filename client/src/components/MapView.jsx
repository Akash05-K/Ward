import { useEffect, useRef } from 'react'

const statusColors = {
  New: '#e74c3c',
  'In Review': '#f1c40f',
  Forwarded: '#3498db',
  'In Progress': '#e67e22',
  Resolved: '#27ae60',
}

export default function MapView({ complaints = [], height = '400px', center = [11.0168, 76.9558] }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (mapInstanceRef.current) return

    const L = window.L
    if (!L) {
      const script = document.createElement('script')
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.onload = () => initMap()
      document.head.appendChild(script)
      return
    }
    initMap()

    function initMap() {
      const L = window.L
      if (!mapRef.current || mapInstanceRef.current) return
      const map = L.map(mapRef.current).setView(center, 13)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)
      mapInstanceRef.current = map
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current || !window.L) return
    const L = window.L
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    const withLocation = complaints.filter((c) => c.location?.lat && c.location?.lng)
    withLocation.forEach((c) => {
      const color = statusColors[c.status] || '#94A3B8'
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:14px;height:14px;background:${color};border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      })
      const marker = L.marker([c.location.lat, c.location.lng], { icon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:200px">
            <strong style="font-size:0.9rem">${c.title}</strong><br/>
            <span style="font-size:0.75rem;color:#6c757d">${c.category} · ${c.status}</span><br/>
            ${c.location.address ? `<span style="font-size:0.75rem">📍 ${c.location.address}</span>` : ''}
          </div>
        `)
      markersRef.current.push(marker)
    })

    if (withLocation.length > 0) {
      const group = L.featureGroup(markersRef.current)
      mapInstanceRef.current.fitBounds(group.getBounds().pad(0.2))
    }
  }, [complaints])

  return (
    <div style={{ position: 'relative' }}>
      <div ref={mapRef} style={{ height, borderRadius: 14, overflow: 'hidden', zIndex: 1 }} />
      <div style={{ position: 'absolute', bottom: 12, right: 12, background: '#1E293B', borderRadius: 10, padding: '8px 12px', boxShadow: '0 2px 10px rgba(0,0,0,0.15)', zIndex: 2, fontSize: '0.72rem' }}>
        {Object.entries(statusColors).map(([s, c]) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
            <div style={{ width: 10, height: 10, background: c, borderRadius: '50%', border: '1.5px solid white', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
            <span style={{ color: '#F8FAFC' }}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
