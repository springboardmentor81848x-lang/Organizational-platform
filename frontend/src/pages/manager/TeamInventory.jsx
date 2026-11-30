import { useMemo, useState } from 'react'
import useFetch from '../../api/useFetch'
import { LEVELS, levelLabel } from '../../config/nav'
import { Async, EmptyState, LEVEL_COLOR, PageHeader } from '../../components/ui'

export default function TeamInventory() {
  const s = useFetch('/manager/inventory')
  const [category, setCategory] = useState('all')
  const d = s.data
  const categories = useMemo(() => [...new Set((d?.skills || []).map((x) => x.category))], [d])
  const skills = (d?.skills || []).filter((x) => category === 'all' || x.category === category)
  return (
    <>
      <PageHeader title="Team skill inventory" subtitle="Each cell shows a person's level. A dashed outline means they are below the level their role requires." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="all">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">{LEVELS.map((l) => <span key={l} className="flex items-center gap-1"><span className="h-3 w-3 rounded" style={{ background: LEVEL_COLOR[l] }} />{levelLabel(l)}</span>)}</div>
      </div>
      <Async state={s}>
        {d && (d.members.length === 0 ? <EmptyState title="No team members yet" /> : (
          <div className="overflow-x-auto rounded-xl2 border border-line bg-white shadow-soft">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-lav-50/60"><tr><th className="th sticky left-0 bg-lav-50">Employee</th>{skills.map((k) => <th key={k.id} className="th min-w-[96px] text-center" title={k.category}>{k.name}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">{d.members.map((m) => (
                <tr key={m.id}><td className="td sticky left-0 bg-white font-bold">{m.fullName}</td>
                  {skills.map((k) => { const lvl = m.levels[k.id]; const req = m.required[k.id]; const below = req && LEVELS.indexOf(lvl) < LEVELS.indexOf(req)
                    return <td key={k.id} className="p-1.5 text-center"><div className={`rounded-lg px-2 py-2 text-xs font-bold ${below ? 'border border-dashed border-peach-500' : ''}`} style={{ background: lvl ? LEVEL_COLOR[lvl] : 'transparent' }} title={req ? `Required: ${levelLabel(req)}` : undefined}>{lvl && lvl !== 'UNAWARE' ? levelLabel(lvl) : lvl ? 'Unaware' : '—'}</div></td> })}
                </tr>))}</tbody>
            </table>
          </div>
        ))}
      </Async>
    </>
  )
}
