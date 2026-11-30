import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from './ui'

/** Requires a signed-in user. With `roles`, also requires one of them; others are sent to their own dashboard. */
export default function RoleGuard({ roles }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner label="Checking your session…" />
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return <Outlet />
}
