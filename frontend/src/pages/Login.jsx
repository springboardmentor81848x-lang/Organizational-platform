import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABEL } from '../config/nav'
import { ErrorNote, Field } from '../components/ui'
import AuthShell from './AuthShell'

const DEMO = [
  ['employee@okgap.demo', 'EMPLOYEE'], ['manager@okgap.demo', 'MANAGER'], ['mentor@okgap.demo', 'MENTOR'],
  ['hr@okgap.demo', 'HR'], ['head@okgap.demo', 'DEPT_HEAD'], ['admin@okgap.demo', 'ADMIN'],
]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { user, login } = useAuth()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(params.get('error') === 'no-account' ? 'That Google account is not linked to an active user. Ask an administrator to create your account.' : '')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!EMAIL.test(email)) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true); setServerError('')
    try { await login(email.trim(), password) } catch (err) { setServerError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in with the account your administrator created."
      aside={
        <div className="mt-8">
          <p className="mb-2 text-xs font-bold text-ink-soft">Demo accounts (password Demo@1234)</p>
          <div className="flex flex-wrap gap-2">
            {DEMO.map(([mail, role]) => (
              <button key={mail} type="button" className="rounded-full bg-white px-3 py-1 text-xs font-bold text-lav-600 shadow-soft hover:bg-lav-100"
                onClick={() => { setEmail(mail); setPassword('Demo@1234'); setErrors({}) }}>{ROLE_LABEL[role]}</button>
            ))}
          </div>
        </div>
      }>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorNote message={serverError} />
        <Field label="Email" htmlFor="email" error={errors.email}><input id="email" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password" htmlFor="password" error={errors.password}><input id="password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="btn-soft w-full" href="/oauth2/authorization/google">Sign in with Google</a>
        <p className="text-center text-sm"><Link className="font-bold text-lav-600 hover:underline" to="/forgot-password">Forgot your password?</Link></p>
      </form>
    </AuthShell>
  )
}
