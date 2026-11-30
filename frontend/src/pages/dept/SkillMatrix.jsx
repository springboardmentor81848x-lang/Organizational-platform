import { useMemo, useState } from 'react'
import useFetch from '../../api/useFetch'
import SkillBars from '../../components/SkillBars'
import { Async, Badge, EmptyState, PageHeader, Table } from '../../components/ui'

export default function SkillMatrix() {
  const s = useFetch('/dept/skill-matrix')
  const [category, setCategory] = useState('all')
  const categories = useMemo(() => [...new Set((s.data || []).map((r) => r.category))], [s.data])
  const rows = (s.data || []).filter((r) => category === 'all' || r.category === category)
  return (
    <>
      <PageHeader title="Department skill matrix" subtitle="Average current level against the average required level, sorted by the largest gap." />
      <div className="mb-4"><select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category"><option value="all">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
      <Async state={s} empty={<EmptyState title="No requirements to compare" text="Gaps appear once HR sets required levels for the job roles in your department." />}>
        {rows.length > 0 && (
          <div className="space-y-6">
            <section className="card"><SkillBars rows={rows.map((r) => ({ name: r.skill, current: Number(r.avgCurrent.toFixed(2)), required: Number(r.avgRequired.toFixed(2)) }))} /></section>
            <Table head={['Skill', 'Category', 'Average current', 'Average required', 'People below required']}>
              {rows.map((r) => <tr key={r.skillId}><td className="td font-bold">{r.skill}</td><td className="td"><Badge tone="lav">{r.category}</Badge></td><td className="td">{r.avgCurrent.toFixed(1)}</td><td className="td">{r.avgRequired.toFixed(1)}</td><td className="td"><Badge tone={r.membersBelow ? 'peach' : 'mint'}>{r.membersBelow} of {r.membersRequired}</Badge></td></tr>)}
            </Table>
          </div>
        )}
      </Async>
    </>
  )
}
