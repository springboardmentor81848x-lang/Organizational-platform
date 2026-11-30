import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import useFetch from '../../api/useFetch'
import { Async, EmptyState, PageHeader, Stat } from '../../components/ui'

export default function ManagerDashboard() {
  const s = useFetch('/dashboard/manager')
  const d = s.data
  const chart = (d?.members || []).map((m) => ({ name: m.fullName.split(' ')[0], 'Skills below required': m.belowRequired }))
  return (
    <>
      <PageHeader title="Team dashboard" subtitle="Skills and gaps for the employees assigned to you." />
      <Async state={s}>
        {d && (d.teamSize === 0 ? <EmptyState title="No employees are assigned to you" text="Ask an administrator to assign you as a team manager." /> : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Team members" value={d.teamSize} tone="sky" />
              <Stat label="Members with gaps" value={d.withGaps} tone="peach" />
              <Stat label="Evidence to review" value={d.pendingReviews} tone="butter" hint={d.pendingReviews ? 'Open Skill Reviews' : undefined} />
            </div>
            <section className="card">
              <div className="mb-3 flex items-center justify-between"><h2 className="font-extrabold">Skills below required level, by person</h2><Link className="btn-soft" to="/team/inventory">Open skill inventory</Link></div>
              <div role="img" aria-label="Bar chart of skills below required level per team member" style={{ height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart}><CartesianGrid stroke="#E8E6F2" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B6882' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6B6882' }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: '#F3F1FC' }} contentStyle={{ borderRadius: 12, border: '1px solid #E8E6F2' }} /><Bar dataKey="Skills below required" fill="#F4C4A8" radius={[8, 8, 0, 0]} barSize={28} /></BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        ))}
      </Async>
    </>
  )
}
