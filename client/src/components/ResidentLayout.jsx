import Topbar from '../components/Topbar'
import BottomNav from '../components/BottomNav'

export default function ResidentLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', background: '#0F172A' }}>
      <Topbar />
      <div className="page-enter" style={{ maxWidth: 900, margin: '0 auto', padding: '1.5rem 1rem 90px' }}>
        {children}
      </div>
      <BottomNav />
    </div>
  )
}
