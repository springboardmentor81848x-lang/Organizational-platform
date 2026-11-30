import { useMemo, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import useFetch from '../../api/useFetch'
import { Async, Badge, EmptyState, ErrorNote, Field, Modal, PageHeader, SearchBox, Table } from '../../components/ui'
import { useToast } from '../../components/Toast'

export default function Competencies() {
  const s = useFetch('/skills?includeInactive=true')
  const toast = useToast()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('all')
  const [editing, setEditing] = useState(null)
  const categories = useMemo(() => [...new Set((s.data || []).map((k) => k.category))], [s.data])
  const rows = (s.data || []).filter((k) => (category === 'all' || k.category === category) && `${k.name} ${k.description || ''}`.toLowerCase().includes(q.toLowerCase()))

  const toggle = async (k) => {
    try { await api.put(`/skills/${k.id}`, { ...k, active: !k.active }); toast(k.active ? 'Skill deactivated' : 'Skill activated'); s.reload() } catch (e) { toast(errorMessage(e)) }
  }

  return (
    <>
      <PageHeader title="Competency framework" subtitle="The shared skill catalogue. Deactivated skills stay on existing records but cannot be newly rated or required."
        actions={<button className="btn-primary" onClick={() => setEditing({})}>Add a skill</button>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-full sm:w-64"><SearchBox value={q} onChange={setQ} placeholder="Search skills" /></div>
        <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category"><option value="all">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <Async state={s}>
        {rows.length === 0 ? <EmptyState title="No skills match" /> : (
          <Table head={['Skill', 'Category', 'Description', 'Status', '']}>
            {rows.map((k) => (
              <tr key={k.id}><td className="td font-bold">{k.name}</td><td className="td"><Badge tone="lav">{k.category}</Badge></td><td className="td max-w-sm text-ink-soft">{k.description || '—'}</td>
                <td className="td"><Badge tone={k.active ? 'mint' : 'gray'}>{k.active ? 'Active' : 'Inactive'}</Badge></td>
                <td className="td whitespace-nowrap text-right"><button className="btn-ghost" onClick={() => setEditing(k)}>Edit</button><button className="btn-ghost" onClick={() => toggle(k)}>{k.active ? 'Deactivate' : 'Activate'}</button></td></tr>))}
          </Table>
        )}
      </Async>
      {editing && <SkillForm initial={editing} categories={categories} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); toast('Skill saved'); s.reload() }} />}
    </>
  )
}

function SkillForm({ initial, categories, onClose, onSaved }) {
  const [f, setF] = useState({ name: initial.name || '', category: initial.category || '', description: initial.description || '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))
  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!f.name.trim()) next.name = 'Enter a skill name.'
    if (!f.category.trim()) next.category = 'Enter or choose a category.'
    setErrors(next); if (Object.keys(next).length) return
    try { initial.id ? await api.put(`/skills/${initial.id}`, { ...f, active: initial.active }) : await api.post('/skills', f); onSaved() } catch (err) { setError(errorMessage(err)) }
  }
  return (
    <Modal title={initial.id ? 'Edit skill' : 'Add a skill'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorNote message={error} />
        <Field label="Name" htmlFor="sk-name" error={errors.name}><input id="sk-name" className="input" value={f.name} onChange={set('name')} /></Field>
        <Field label="Category" htmlFor="sk-cat" error={errors.category}><input id="sk-cat" list="cats" className="input" value={f.category} onChange={set('category')} /><datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist></Field>
        <Field label="Description" htmlFor="sk-desc"><textarea id="sk-desc" rows={3} maxLength={500} className="input" value={f.description} onChange={set('description')} /></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary">Save skill</button></div>
      </form>
    </Modal>
  )
}
