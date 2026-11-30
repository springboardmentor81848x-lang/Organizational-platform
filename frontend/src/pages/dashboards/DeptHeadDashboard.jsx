import { Link } from 'react-router-dom'
import useFetch from '../../api/useFetch'
import SkillBars from '../../components/SkillBars'
import { Async, EmptyState, PageHeader, Stat } from '../../components/ui'

export default function DeptHeadDashboard() {
  const overview = useFetch('/dept/overview')
  const matrix = useFetch('/dept/skill-matrix')
  const o = overview.data
  const m = matrix.data || []
  const worst = m.slice(0, 6).map((r) => ({ name: r.skill, current: Number(r.avgCurrent.toFixed(2)), required: Number(r.avgRequired.toFixed(2)) }))
  return (
    <>
      <PageHeader title={o ? `${o.department} capability` : 'Department dashboard'} subtitle="Where the department falls shortest of what its roles require." />
      <Async state={overview}>
        {o && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Headcount" value={o.headcount} tone="butter" />
              <Stat label="Teams" value={o.teams.length} tone="sky" />
              <Stat label="Skills with a gap" value={m.filter((r) => r.avgCurrent < r.avgRequired).length} hint={`of ${m.length} required skills`} tone="peach" />
            </div>
            <section className="card">
              <div className="mb-3 flex items-center justify-between"><h2 className="font-extrabold">Largest gaps (average level)</h2><Link className="btn-soft" to="/dept/matrix">Full skill matrix</Link></div>
              <Async state={matrix}>{worst.length ? <SkillBars rows={worst} /> : <EmptyState title="No role requirements to compare" text="HR defines required levels per job role; gaps appear here once they exist." />}</Async>
            </section>
          </div>
        )}
      </Async>
    </>
  )
}
