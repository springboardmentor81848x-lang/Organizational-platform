import { useState } from 'react'
import api, { errorMessage } from '../../api/client'
import useFetch from '../../api/useFetch'
import { Async, EmptyState, ErrorNote, Field, Modal, PageHeader, Table } from '../../components/ui'
import { useToast } from '../../components/Toast'

export default function OrgSetup() {
  const depts = useFetch('/org/departments')
  const teams = useFetch('/org/teams')
  const users = useFetch('/admin/users')
  const toast = useToast()
  const [dept, setDept] = useState(null)
  const [team, setTeam] = useState(null)
  const managers = (users.data || []).filter((u) => u.role === 'MANAGER' && u.active)
  const done = (msg) => { setDept(null); setTeam(null); toast(msg); depts.reload(); teams.reload() }

  return (
    <>
      <PageHeader title="Department and team setup" subtitle="A manager sees only the teams they are assigned to, so keep this up to date."
        actions={<><button className="btn-soft" onClick={() => setDept({})}>Add a department</button><button className="btn-primary" onClick={() => setTeam({})}>Add a team</button></>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-1"><h2 className="mb-3 font-extrabold">Departments</h2>
          <Async state={depts} empty={<EmptyState title="No departments yet" />}><ul className="card divide-y divide-line !p-2">{(depts.data || []).map((d) => <li key={d.id} className="flex items-center justify-between px-3 py-2.5"><span className="font-bold">{d.name}</span><button className="btn-ghost" onClick={() => setDept(d)}>Rename</button></li>)}</ul></Async></section>
        <section className="lg:col-span-2"><h2 className="mb-3 font-extrabold">Teams</h2>
          <Async state={teams} empty={<EmptyState title="No teams yet" />}>
            <Table head={['Team', 'Department', 'Manager', 'People', '']}>{(teams.data || []).map((t) => <tr key={t.id}><td className="td font-bold">{t.name}</td><td className="td">{t.departmentName}</td><td className="td">{t.managerName || <span className="text-ink-faint">Unassigned</span>}</td><td className="td">{t.members}</td><td className="td text-right"><button className="btn-ghost" onClick={() => setTeam(t)}>Edit</button></td></tr>)}</Table>
          </Async></section>
      </div>
      {dept && <DeptForm initial={dept} onClose={() => setDept(null)} onSaved={() => done('Department saved')} />}
      {team && <TeamForm initial={team} depts={depts.data || []} managers={managers} onClose={() => setTeam(null)} onSaved={() => done('Team saved')} />}
    </>
  )
}

function DeptForm({ initial, onClose, onSaved }) {
  const [name, setName] = useState(initial.name || '')
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) { setError('Enter a department name.'); return }
    try { initial.id ? await api.put(`/admin/departments/${initial.id}`, { name }) : await api.post('/admin/departments', { name }); onSaved() } catch (err) { setError(errorMessage(err)) }
  }
  return (
    <Modal title={initial.id ? 'Rename department' : 'Add a department'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate><ErrorNote message={error} />
        <Field label="Name" htmlFor="d-name"><input id="d-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary">Save department</button></div></form>
    </Modal>
  )
}

function TeamForm({ initial, depts, managers, onClose, onSaved }) {
  const [f, setF] = useState({ name: initial.name || '', departmentId: initial.departmentId || '', managerId: initial.managerId || '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const submit = async (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.departmentId) { setError('Enter a team name and choose a department.'); return }
    const body = { ...f, managerId: f.managerId || null }
    try { initial.id ? await api.put(`/admin/teams/${initial.id}`, body) : await api.post('/admin/teams', body); onSaved() } catch (err) { setError(errorMessage(err)) }
  }
  return (
    <Modal title={initial.id ? 'Edit team' : 'Add a team'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate><ErrorNote message={error} />
        <Field label="Team name" htmlFor="t-name"><input id="t-name" className="input" value={f.name} onChange={set('name')} /></Field>
        <Field label="Department" htmlFor="t-dept"><select id="t-dept" className="input" value={f.departmentId} onChange={set('departmentId')}><option value="">Choose…</option>{depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
        <Field label="Manager" htmlFor="t-mgr"><select id="t-mgr" className="input" value={f.managerId} onChange={set('managerId')}><option value="">Unassigned</option>{managers.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}</select></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary">Save team</button></div></form>
    </Modal>
  )
}
