import { useMemo, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import useFetch from '../../api/useFetch'
import { useAuth } from '../../context/AuthContext'
import { ROLE_LABEL } from '../../config/nav'
import { Async, Badge, EmptyState, ErrorNote, Field, Modal, PageHeader, SearchBox, Table } from '../../components/ui'
import { useToast } from '../../components/Toast'

export default function Users() {
  const { user: me } = useAuth()
  const users = useFetch('/admin/users')
  const depts = useFetch('/org/departments')
  const teams = useFetch('/org/teams')
  const jobRoles = useFetch('/job-roles')
  const toast = useToast()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('all')
  const [editing, setEditing] = useState(null)
  const rows = useMemo(() => (users.data || []).filter((u) => (role === 'all' || u.role === role) && `${u.fullName} ${u.email}`.toLowerCase().includes(q.toLowerCase())), [users.data, q, role])
  const refs = { depts: depts.data || [], teams: teams.data || [], jobRoles: jobRoles.data || [] }

  return (
    <>
      <PageHeader title="User management" subtitle="Create accounts, assign roles and deactivate people who have left." actions={<button className="btn-primary" onClick={() => setEditing({ isNew: true })}>Create a user</button>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-full sm:w-64"><SearchBox value={q} onChange={setQ} placeholder="Search name or email" /></div>
        <select className="input w-auto" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role"><option value="all">All roles</option>{Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <Async state={users}>
        {rows.length === 0 ? <EmptyState title="No users match" /> : (
          <Table head={['Name', 'Role', 'Department', 'Team', 'Status', '']}>
            {rows.map((u) => (
              <tr key={u.id}><td className="td"><div className="font-bold">{u.fullName}</div><div className="text-xs text-ink-soft">{u.email}</div></td><td className="td">{ROLE_LABEL[u.role]}</td><td className="td">{u.departmentName || '—'}</td><td className="td">{u.teamName || '—'}</td>
                <td className="td"><Badge tone={u.active ? 'mint' : 'gray'}>{u.active ? 'Active' : 'Deactivated'}</Badge></td><td className="td text-right"><button className="btn-ghost" onClick={() => setEditing(u)}>Edit</button></td></tr>))}
          </Table>
        )}
      </Async>
      {editing && <UserForm initial={editing} refs={refs} isSelf={editing.id === me.id} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); toast('User saved'); users.reload(); teams.reload() }} />}
    </>
  )
}

function UserForm({ initial, refs, isSelf, onClose, onSaved }) {
  const isNew = !!initial.isNew
  const [f, setF] = useState({ email: initial.email || '', fullName: initial.fullName || '', role: initial.role || 'EMPLOYEE', password: '', active: initial.active ?? true, jobTitle: initial.jobTitle || '', departmentId: initial.departmentId || '', teamId: initial.teamId || '', jobRoleId: initial.jobRoleId || '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (isNew && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) next.email = 'Enter a valid email address.'
    if (!f.fullName.trim()) next.fullName = 'Enter a name.'
    if (isNew && f.password.length < 8) next.password = 'Use at least 8 characters.'
    setErrors(next); if (Object.keys(next).length) return
    const body = { ...f, departmentId: f.departmentId || null, teamId: f.teamId || null, jobRoleId: f.jobRoleId || null }
    try { isNew ? await api.post('/admin/users', body) : await api.put(`/admin/users/${initial.id}`, body); onSaved() } catch (err) { setError(errorMessage(err)) }
  }
  const select = (k, label, options) => (
    <Field label={label} htmlFor={`u-${k}`}><select id={`u-${k}`} className="input" value={f[k]} onChange={set(k)}><option value="">None</option>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>
  )
  return (
    <Modal title={isNew ? 'Create a user' : `Edit ${initial.fullName}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorNote message={error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="u-name" error={errors.fullName}><input id="u-name" className="input" value={f.fullName} onChange={set('fullName')} /></Field>
          <Field label="Email" htmlFor="u-email" error={errors.email}><input id="u-email" type="email" className="input" value={f.email} onChange={set('email')} disabled={!isNew} /></Field>
          <Field label="Role" htmlFor="u-role"><select id="u-role" className="input" value={f.role} onChange={set('role')} disabled={isSelf}>{Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <Field label="Job title" htmlFor="u-title"><input id="u-title" className="input" value={f.jobTitle} onChange={set('jobTitle')} /></Field>
          {select('departmentId', 'Department', refs.depts)}
          {select('teamId', 'Team', refs.teams.filter((t) => !f.departmentId || String(t.departmentId) === String(f.departmentId)))}
          {select('jobRoleId', 'Job role', refs.jobRoles)}
          {isNew && <Field label="Temporary password" htmlFor="u-pw" error={errors.password}><input id="u-pw" type="password" autoComplete="new-password" className="input" value={f.password} onChange={set('password')} /></Field>}
        </div>
        {!isNew && <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={f.active} disabled={isSelf} onChange={(e) => setF((x) => ({ ...x, active: e.target.checked }))} />Account is active</label>}
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary">{isNew ? 'Create user' : 'Save changes'}</button></div>
      </form>
    </Modal>
  )
}
