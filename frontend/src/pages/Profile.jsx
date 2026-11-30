import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABEL } from '../config/nav'
import { Badge, ErrorNote, Field, PageHeader } from '../components/ui'
import { useToast } from '../components/Toast'

export default function Profile() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState({ fullName: '', jobTitle: '', yearsExperience: '', education: '', bio: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setForm({ fullName: user.fullName || '', jobTitle: user.jobTitle || '', yearsExperience: user.yearsExperience ?? '', education: user.education || '', bio: user.bio || '' })
  }, [user])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Enter your name.'
    const years = form.yearsExperience === '' ? null : Number(form.yearsExperience)
    if (years !== null && (!Number.isInteger(years) || years < 0 || years > 60)) next.yearsExperience = 'Enter whole years between 0 and 60.'
    if (form.bio.length > 1000) next.bio = 'Keep this under 1,000 characters.'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true); setServerError('')
    try {
      const { data } = await api.put('/profile', { ...form, yearsExperience: years })
      setUser(data); toast('Profile saved')
    } catch (err) { setServerError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <>
      <PageHeader title={user.role === 'MENTOR' ? 'Mentor profile' : 'My profile'} subtitle="Your details are visible to the people who need them for your role." />
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={save} className="card space-y-4 lg:col-span-2" noValidate>
          <ErrorNote message={serverError} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="fullName" error={errors.fullName}><input id="fullName" className="input" value={form.fullName} onChange={set('fullName')} /></Field>
            <Field label="Job title" htmlFor="jobTitle"><input id="jobTitle" className="input" value={form.jobTitle} onChange={set('jobTitle')} /></Field>
            <Field label="Years of experience" htmlFor="years" error={errors.yearsExperience}><input id="years" inputMode="numeric" className="input" value={form.yearsExperience} onChange={set('yearsExperience')} /></Field>
            <Field label="Education" htmlFor="education"><input id="education" className="input" value={form.education} onChange={set('education')} /></Field>
          </div>
          <Field label={user.role === 'MENTOR' ? 'Topics you can mentor on' : 'About you'} htmlFor="bio" error={errors.bio}><textarea id="bio" rows={4} className="input" value={form.bio} onChange={set('bio')} /></Field>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>
        <aside className="card h-fit space-y-3 text-sm">
          <h2 className="font-extrabold">Assigned by your administrator</h2>
          <Row k="Email" v={user.email} /><Row k="Role" v={<Badge tone="lav">{ROLE_LABEL[user.role]}</Badge>} />
          <Row k="Department" v={user.departmentName} /><Row k="Team" v={user.teamName} /><Row k="Job role" v={user.jobRoleName} />
        </aside>
      </div>
    </>
  )
}

const Row = ({ k, v }) => <div className="flex justify-between gap-3"><span className="text-ink-soft">{k}</span><span className="text-right font-semibold">{v || '—'}</span></div>
