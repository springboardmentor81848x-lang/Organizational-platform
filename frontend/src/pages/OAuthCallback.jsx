import { useEffect } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from '../components/ui'

export default function OAuthCallback() {
  const [params] = useSearchParams()
  const { acceptToken } = useAuth()
  const navigate = useNavigate()
  const token = params.get('token')

  useEffect(() => {
    if (token) acceptToken(token).then(() => navigate('/dashboard', { replace: true }))
  }, [token, acceptToken, navigate])

  if (!token) return <Navigate to="/login" replace />
  return <Spinner label="Signing you in…" />
}
