import { Link } from 'react-router-dom'
import useFetch from '../../api/useFetch'
import { Async, EmptyState, LevelPill, PageHeader, Stat } from '../../components/ui'

export default function MentorDashboard() {
  const s = useFetch('/dashboard/mentor')
  const d = s.data
  return (
    <>
      <PageHeader title={d ? `Hello, ${d.fullName.split(' ')[0]}` : 'Dashboard'} subtitle="Your mentoring profile. Mentee requests and sessions arrive with the mentorship milestone." />
      <Async state={s}>
        {d && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Areas of expertise" value={d.expertise.length} hint="Skills rated Advanced or Expert" tone="mint" />
              <Stat label="Skills rated" value={d.ratedSkills} tone="lav" />
              <Stat label="Evidence awaiting review" value={d.pendingReviews} tone="butter" />
            </div>
            <section className="card">
              <h2 className="mb-3 font-extrabold">What you can mentor on</h2>
              {d.expertise.length === 0 ? <EmptyState title="No expertise listed yet" text="Rate skills at Advanced or Expert and they appear here for mentee matching." action={<Link className="btn-primary" to="/skills">Add skills</Link>} /> : (
                <ul className="grid gap-3 sm:grid-cols-2">{d.expertise.map((e) => (
                  <li key={e.skillId} className="flex items-center justify-between rounded-xl bg-mint-50 px-4 py-3"><span className="font-bold">{e.skillName}</span><LevelPill level={e.level} /></li>))}</ul>
              )}
            </section>
          </div>
        )}
      </Async>
    </>
  )
}
