import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { ErrorNote, Field } from '../components/ui'
import AuthShell from './AuthShell'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (password.length < 8) { setError('Use at least 8 characters.'); return }
    if (password !== confirm) { setError('The two passwords do not match.'); return }
    try { setDone((await api.post('/auth/reset', { token: params.get('token'), password })).data.message) } catch (err) { setError(errorMessage(err)) }
  }

  return (
    <AuthShell title="Choose a new password">
      {done ? <div className="rounded-xl bg-mint-50 p-4 text-sm text-mint-500">{done}</div> : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <ErrorNote message={error} />
          <Field label="New password" htmlFor="np"><input id="np" type="password" autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Field label="Confirm password" htmlFor="cp"><input id="cp" type="password" autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
          <button className="btn-primary w-full">Update password</button>
        </form>
      )}
      <p className="mt-4 text-center text-sm"><Link className="font-bold text-lav-600 hover:underline" to="/login">Back to sign in</Link></p>
    </AuthShell>
  )
}
