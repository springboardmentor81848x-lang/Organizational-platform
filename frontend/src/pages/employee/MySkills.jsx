import { useMemo, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import useFetch from '../../api/useFetch'
import { useAuth } from '../../context/AuthContext'
import { LEVELS, levelLabel } from '../../config/nav'
import { Async, EmptyState, ErrorNote, Field, LevelPill, Modal, PageHeader, ReviewBadge, SearchBox, Table, fmtDate } from '../../components/ui'
import { useToast } from '../../components/Toast'

export default function MySkills() {
  const { user } = useAuth()
  const rows = useFetch('/profile/skills')
  const catalogue = useFetch('/skills')
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null)

  const shown = useMemo(() => (rows.data || []).filter((r) => {
    if (query && !r.skillName.toLowerCase().includes(query.toLowerCase())) return false
    if (filter === 'gaps') return r.requiredLevel && LEVELS.indexOf(r.level) < LEVELS.indexOf(r.requiredLevel)
    if (filter === 'pending') return r.reviewStatus === 'PENDING'
    return true
  }), [rows.data, query, filter])

  const remove = async (r) => {
    try { await api.delete(`/profile/skills/${r.skillId}`); toast('Skill removed'); rows.reload() } catch (e) { toast(errorMessage(e)) }
  }

  return (
    <>
      <PageHeader title={user.role === 'MENTOR' ? 'Expertise and skills' : 'My skills'}
        subtitle="Rate yourself on a five-level scale. Adding evidence sends it to your manager for review."
        actions={<button className="btn-primary" onClick={() => setEditing({})}>Add or update a skill</button>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-full sm:w-64"><SearchBox value={query} onChange={setQuery} placeholder="Search your skills" /></div>
        <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter skills">
          <option value="all">All skills</option><option value="gaps">Below required level</option><option value="pending">Awaiting review</option>
        </select>
      </div>
      <Async state={rows} empty={<EmptyState title="No skills yet" text="Add the skills you use at work and rate where you are today." action={<button className="btn-primary" onClick={() => setEditing({})}>Add your first skill</button>} />}>
        {shown.length === 0 ? <EmptyState title="Nothing matches" text="Try a different search or filter." /> : (
          <Table head={['Skill', 'Current', 'Required', 'Evidence', '']}>
            {shown.map((r) => (
              <tr key={r.skillId}>
                <td className="td"><div className="font-bold">{r.skillName}</div><div className="text-xs text-ink-soft">{r.category}</div></td>
                <td className="td">{r.rated ? <LevelPill level={r.level} /> : <span className="text-xs text-ink-faint">Not rated</span>}</td>
                <td className="td">{r.requiredLevel ? <LevelPill level={r.requiredLevel} /> : <span className="text-ink-faint">—</span>}</td>
                <td className="td max-w-xs">{r.evidence ? <><p className="line-clamp-2 text-xs text-ink-soft">{r.evidence}</p><div className="mt-1 flex items-center gap-2"><ReviewBadge status={r.reviewStatus} /><span className="text-xs text-ink-faint">{fmtDate(r.updatedAt)}</span></div></> : <span className="text-ink-faint">—</span>}</td>
                <td className="td text-right whitespace-nowrap">
                  <button className="btn-ghost" onClick={() => setEditing(r)}>{r.rated ? 'Edit' : 'Rate'}</button>
                  {r.rated && <button className="btn-ghost" onClick={() => remove(r)}>Remove</button>}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
      {editing && <SkillModal initial={editing} catalogue={catalogue.data || []} existing={rows.data || []} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); toast('Skill saved'); rows.reload() }} />}
    </>
  )
}

function SkillModal({ initial, catalogue, existing, onClose, onSaved }) {
  const [skillId, setSkillId] = useState(initial.skillId || '')
  const [level, setLevel] = useState(initial.rated ? initial.level : 'BEGINNER')
  const [evidence, setEvidence] = useState(initial.evidence || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const locked = !!initial.skillId

  const submit = async (e) => {
    e.preventDefault()
    if (!skillId) { setError('Choose a skill.'); return }
    setBusy(true)
    try { await api.put(`/profile/skills/${skillId}`, { level, evidence }); onSaved() } catch (err) { setError(errorMessage(err)); setBusy(false) }
  }

  return (
    <Modal title={locked ? initial.skillName : 'Add or update a skill'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorNote message={error} />
        {!locked && (
          <Field label="Skill" htmlFor="skill">
            <select id="skill" className="input" value={skillId} onChange={(e) => { setSkillId(e.target.value); const m = existing.find((r) => String(r.skillId) === e.target.value && r.rated); if (m) { setLevel(m.level); setEvidence(m.evidence || '') } }}>
              <option value="">Choose a skill…</option>
              {catalogue.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.category})</option>)}
            </select>
          </Field>
        )}
        <Field label="Your level" htmlFor="level">
          <select id="level" className="input" value={level} onChange={(e) => setLevel(e.target.value)}>
            {LEVELS.map((l) => <option key={l} value={l}>{levelLabel(l)}</option>)}
          </select>
        </Field>
        <Field label="Evidence (optional)" htmlFor="evidence"><textarea id="evidence" rows={3} maxLength={1000} className="input" value={evidence} onChange={(e) => setEvidence(e.target.value)} placeholder="A project, certificate or result that shows this level" /></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save skill'}</button></div>
      </form>
    </Modal>
  )
}
