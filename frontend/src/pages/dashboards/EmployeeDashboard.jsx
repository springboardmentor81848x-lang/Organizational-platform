import { Link } from 'react-router-dom'
import useFetch from '../../api/useFetch'
import SkillBars from '../../components/SkillBars'
import { Async, Badge, EmptyState, LevelPill, PageHeader, Stat } from '../../components/ui'
import { LEVELS } from '../../config/nav'

const gapOf = (r) => (r.requiredLevel ? Math.max(0, LEVELS.indexOf(r.requiredLevel) - LEVELS.indexOf(r.level)) : 0)

export default function EmployeeDashboard() {
  const s = useFetch('/dashboard/employee')
  const d = s.data
  const chart = (d?.skills || []).filter((r) => r.rated || r.requiredLevel).map((r) => ({ name: r.skillName, current: LEVELS.indexOf(r.level), required: r.requiredLevel ? LEVELS.indexOf(r.requiredLevel) : undefined }))
  const gaps = (d?.skills || []).filter((r) => gapOf(r) > 0).sort((a, b) => gapOf(b) - gapOf(a))
  return (
    <>
      <PageHeader title={d ? `Hello, ${d.fullName.split(' ')[0]}` : 'Dashboard'} subtitle={d?.jobRole ? `Your skills compared with what a ${d.jobRole} needs.` : 'Your personal skill summary.'} />
      <Async state={s}>
        {d && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Skills rated" value={d.ratedSkills} tone="lav" />
              <Stat label="Average level" value={d.avgLevel.toFixed(1)} hint="0 Unaware – 4 Expert" tone="sky" />
              <Stat label="Below required level" value={d.belowRequired} hint={`of ${d.requiredSkills} required skills`} tone="peach" />
              <Stat label="Awaiting review" value={d.pendingReviews} tone="butter" />
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <section className="card lg:col-span-2">
                <h2 className="mb-3 font-extrabold">Current vs required level</h2>
                {chart.length ? <SkillBars rows={chart} /> : <EmptyState title="No skills to chart yet" text="Rate your skills to see how you compare with your role." action={<Link className="btn-primary" to="/skills">Rate my skills</Link>} />}
              </section>
              <section className="card">
                <h2 className="mb-3 font-extrabold">Biggest gaps</h2>
                {gaps.length === 0 ? <p className="text-sm text-ink-soft">{d.requiredSkills ? 'You meet every required level. Nice work.' : 'No role requirements are set for your job role yet.'}</p> : (
                  <ul className="space-y-3">{gaps.slice(0, 5).map((g) => (
                    <li key={g.skillId} className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-bold">{g.skillName}</span><span className="flex items-center gap-1"><LevelPill level={g.level} /><span className="text-ink-faint">to</span><LevelPill level={g.requiredLevel} /></span>
                    </li>))}</ul>
                )}
                <Link to="/skills" className="btn-soft mt-4 w-full">Update my skills</Link>
              </section>
            </div>
            {!d.jobRole && <Badge tone="butter">No job role is assigned to you yet, so there is nothing to compare against.</Badge>}
          </div>
        )}
      </Async>
    </>
  )
}
