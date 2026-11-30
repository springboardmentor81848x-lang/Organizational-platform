import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import useFetch from '../../api/useFetch'
import { Async, Badge, EmptyState, PageHeader, SearchBox, Table } from '../../components/ui'

const SORTS = { name: (a, b) => a.fullName.localeCompare(b.fullName), gaps: (a, b) => b.belowRequired - a.belowRequired, level: (a, b) => a.avgLevel - b.avgLevel }

export default function MyTeam() {
  const s = useFetch('/manager/team')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('name')
  const rows = useMemo(() => (s.data || []).filter((m) => `${m.fullName} ${m.jobTitle} ${m.jobRoleName}`.toLowerCase().includes(q.toLowerCase())).sort(SORTS[sort]), [s.data, q, sort])
  return (
    <>
      <PageHeader title="My team" subtitle="Only employees on teams assigned to you are shown." />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-full sm:w-64"><SearchBox value={q} onChange={setQ} placeholder="Search by name or role" /></div>
        <select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort team">
          <option value="name">Sort by name</option><option value="gaps">Most gaps first</option><option value="level">Lowest average level first</option>
        </select>
      </div>
      <Async state={s} empty={<EmptyState title="No employees assigned" text="Ask an administrator to assign you as a team manager." />}>
        {rows.length === 0 ? <EmptyState title="Nobody matches that search" /> : (
          <Table head={['Employee', 'Job role', 'Team', 'Skills rated', 'Average level', 'Below required', 'Reviews']}>
            {rows.map((m) => (
              <tr key={m.id}>
                <td className="td"><div className="font-bold">{m.fullName}</div><div className="text-xs text-ink-soft">{m.jobTitle}</div></td>
                <td className="td">{m.jobRoleName || '—'}</td><td className="td">{m.teamName || '—'}</td>
                <td className="td">{m.skillCount}</td><td className="td">{m.avgLevel.toFixed(1)}</td>
                <td className="td"><Badge tone={m.belowRequired ? 'peach' : 'mint'}>{m.belowRequired}</Badge></td>
                <td className="td">{m.pendingReviews ? <Link to="/team/reviews"><Badge tone="butter">{m.pendingReviews} pending</Badge></Link> : <span className="text-ink-faint">—</span>}</td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
    </>
  )
}
