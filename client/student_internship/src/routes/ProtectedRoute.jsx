import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, userProfile, loading } = useAuth()

  if (loading) return null
  if (!currentUser) return <Navigate to="/login" />
  if (allowedRoles && !allowedRoles.includes(userProfile?.role)) {
    return <Navigate to="/" />
  }
  if (allowedRoles && !userProfile) return null

  return children
}

export default ProtectedRoute