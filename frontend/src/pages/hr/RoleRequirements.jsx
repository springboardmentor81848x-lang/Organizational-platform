import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import useFetch from '../../api/useFetch'
import { LEVELS, levelLabel } from '../../config/nav'
import { Async, Badge, EmptyState, ErrorNote, Field, LevelPill, Modal, PageHeader, Table, fmtDateTime } from '../../components/ui'
import { useToast } from '../../components/Toast'

export default function RoleRequirements() {
  const roles = useFetch('/job-roles')
  const depts = useFetch('/org/departments')
  const skills = useFetch('/skills')
  const toast = useToast()
  const [roleId, setRoleId] = useState('')
  const [reqs, setReqs] = useState({ data: null, loading: false, error: '' })
  const [history, setHistory] = useState([])
  const [adding, setAdding] = useState(false)
  const [newRole, setNewRole] = useState(false)

  const load = async (id) => {
    if (!id) return
    setReqs((r) => ({ ...r, loading: true, error: '' }))
    try {
      const [a, b] = await Promise.all([api.get(`/job-roles/${id}/requirements`), api.get(`/job-roles/${id}/history`)])
      setReqs({ data: a.data, loading: false, error: '' }); setHistory(b.data)
    } catch (e) { setReqs({ data: null, loading: false, error: errorMessage(e) }) }
  }
  useEffect(() => { if (!roleId && roles.data?.length) setRoleId(String(roles.data[0].id)) }, [roles.data, roleId])
  useEffect(() => { load(roleId) }, [roleId])

  const setLevel = async (skillId, level) => {
    try { await api.put(`/job-roles/${roleId}/requirements/${skillId}`, { level }); toast('Requirement updated'); load(roleId); roles.reload() } catch (e) { toast(errorMessage(e)) }
  }
  const remove = async (skillId) => {
    try { await api.delete(`/job-roles/${roleId}/requirements/${skillId}`); toast('Requirement removed'); load(roleId); roles.reload() } catch (e) { toast(errorMessage(e)) }
  }

  return (
    <>
      <PageHeader title="Role requirements" subtitle="Set the proficiency each job role needs. Every change is versioned and listed below."
        actions={<><button className="btn-soft" onClick={() => setNewRole(true)}>New job role</button><button className="btn-primary" disabled={!roleId} onClick={() => setAdding(true)}>Add a requirement</button></>} />
      <Async state={roles} empty={<EmptyState title="No job roles yet" action={<button className="btn-primary" onClick={() => setNewRole(true)}>Create the first job role</button>} />}>
        <div className="mb-4 max-w-sm"><select className="input" value={roleId} onChange={(e) => setRoleId(e.target.value)} aria-label="Job role">{(roles.data || []).map((r) => <option key={r.id} value={r.id}>{r.name}{r.departmentName ? ` · ${r.departmentName}` : ''} ({r.requirementCount})</option>)}</select></div>
        <Async state={{ ...reqs, reload: () => load(roleId) }}>
          {reqs.data?.length === 0 ? <EmptyState title="This role has no requirements" text="Add the skills and levels people in this role should reach." action={<button className="btn-primary" onClick={() => setAdding(true)}>Add a requirement</button>} /> : (
            <Table head={['Skill', 'Category', 'Required level', 'Version', '']}>
              {(reqs.data || []).map((r) => (
                <tr key={r.skillId}><td className="td font-bold">{r.skillName}</td><td className="td"><Badge tone="lav">{r.category}</Badge></td>
                  <td className="td"><select className="input !w-40 !py-1" value={r.requiredLevel} onChange={(e) => setLevel(r.skillId, e.target.value)} aria-label={`Required level for ${r.skillName}`}>{LEVELS.slice(1).map((l) => <option key={l} value={l}>{levelLabel(l)}</option>)}</select></td>
                  <td className="td text-ink-soft">v{r.version}</td><td className="td text-right"><button className="btn-ghost" onClick={() => remove(r.skillId)}>Remove</button></td></tr>))}
            </Table>
          )}
        </Async>
        {history.length > 0 && (
          <section className="card mt-6"><h2 className="mb-3 font-extrabold">Change history</h2>
            <ul className="divide-y divide-line text-sm">{history.map((h) => (
              <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span><span className="font-bold">{h.skillName}</span> {h.oldLevel ? <><LevelPill level={h.oldLevel} /> → </> : 'added at '}{h.newLevel ? <LevelPill level={h.newLevel} /> : 'removed'} <span className="text-ink-faint">v{h.version}</span></span><span className="text-xs text-ink-faint">{h.changedBy} · {fmtDateTime(h.changedAt)}</span></li>))}</ul></section>
        )}
      </Async>
      {adding && <AddRequirement skills={skills.data || []} taken={(reqs.data || []).map((r) => r.skillId)} onClose={() => setAdding(false)} onSave={async (skillId, level) => { await setLevel(skillId, level); setAdding(false) }} />}
      {newRole && <NewRole depts={depts.data || []} onClose={() => setNewRole(false)} onSaved={(j) => { setNewRole(false); toast('Job role created'); roles.reload(); setRoleId(String(j.id)) }} />}
    </>
  )
}

function AddRequirement({ skills, taken, onClose, onSave }) {
  const [skillId, setSkillId] = useState('')
  const [level, setLevel] = useState('INTERMEDIATE')
  const [error, setError] = useState('')
  const available = skills.filter((s) => !taken.includes(s.id))
  return (
    <Modal title="Add a requirement" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); if (!skillId) { setError('Choose a skill.'); return } onSave(skillId, level) }} className="space-y-4" noValidate>
        <ErrorNote message={error} />
        <Field label="Skill" htmlFor="rq-skill"><select id="rq-skill" className="input" value={skillId} onChange={(e) => setSkillId(e.target.value)}><option value="">Choose a skill…</option>{available.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.category})</option>)}</select></Field>
        <Field label="Required level" htmlFor="rq-level"><select id="rq-level" className="input" value={level} onChange={(e) => setLevel(e.target.value)}>{LEVELS.slice(1).map((l) => <option key={l} value={l}>{levelLabel(l)}</option>)}</select></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary">Add requirement</button></div>
      </form>
    </Modal>
  )
}

function NewRole({ depts, onClose, onSaved }) {
  const [name, setName] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) { setError('Enter a job role name.'); return }
    try { onSaved((await api.post('/job-roles', { name, departmentId: departmentId || null })).data) } catch (err) { setError(errorMessage(err)) }
  }
  return (
    <Modal title="New job role" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorNote message={error} />
        <Field label="Name" htmlFor="jr-name"><input id="jr-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Department" htmlFor="jr-dept"><select id="jr-dept" className="input" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}><option value="">No department</option>{depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary">Create role</button></div>
      </form>
    </Modal>
  )
}
