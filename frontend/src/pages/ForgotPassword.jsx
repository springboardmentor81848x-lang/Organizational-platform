import { useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { ErrorNote, Field } from '../components/ui'
import AuthShell from './AuthShell'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return }
    setBusy(true); setError('')
    try { setMessage((await api.post('/auth/forgot', { email })).data.message) } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <AuthShell title="Reset your password" subtitle="We will send a link that works for 30 minutes.">
      {message ? <div className="rounded-xl bg-mint-50 p-4 text-sm text-mint-500">{message}</div> : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <ErrorNote message={error} />
          <Field label="Email" htmlFor="fp-email"><input id="fp-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
      <p className="mt-4 text-center text-sm"><Link className="font-bold text-lav-600 hover:underline" to="/login">Back to sign in</Link></p>
    </AuthShell>
  )
}
