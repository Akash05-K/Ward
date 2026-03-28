const catColors = {
  General: '#94A3B8', 'Road Work': '#e67e22', 'Water Supply': '#2980b9',
  Event: '#8e44ad', Alert: '#e74c3c', Other: '#7f8c8d',
}

export default function AnnouncementCard({ ann }) {
  return (
    <div className="ann-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <span className="ann-category">{ann.category || 'General'}</span>
          <h6 style={{ margin: '4px 0 6px', fontFamily: 'Poppins', fontWeight: 600, fontSize: '1rem', color: '#3B82F6' }}>
            {ann.title}
          </h6>
          <p style={{ margin: 0, color: '#F8FAFC', fontSize: '0.88rem', lineHeight: 1.6 }}>{ann.body}</p>
        </div>
      </div>
      <div style={{ marginTop: 10, display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ fontSize: '0.73rem', color: '#94A3B8' }}>
          📅 {new Date(ann.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
        </span>
        {ann.language && (
          <span style={{ fontSize: '0.72rem', background: '#334155', color: '#3B82F6', padding: '1px 8px', borderRadius: 20 }}>
            {ann.language === 'both' ? 'EN + தமிழ்' : ann.language === 'ta' ? 'தமிழ்' : 'English'}
          </span>
        )}
      </div>
    </div>
  )
}
