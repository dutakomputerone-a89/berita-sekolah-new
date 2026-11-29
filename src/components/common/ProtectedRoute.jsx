import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import Loader from './Loader'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="app-scope grid min-h-[100dvh] place-items-center"><Loader rows={3} label="Memeriksa sesi" /></div>
  }
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location }} />
  if (adminOnly && !isAdmin) return <Navigate to="/admin" replace />

  return children
}
