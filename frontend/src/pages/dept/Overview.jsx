import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import useFetch from '../../api/useFetch'
import { Async, EmptyState, PageHeader, Stat } from '../../components/ui'

export default function Overview() {
  const s = useFetch('/dept/overview')
  const o = s.data
  const roles = Object.entries(o?.byJobRole || {}).map(([name, value]) => ({ name, value }))
  return (
    <>
      <PageHeader title="Department overview" subtitle="Teams and roles in your department. Individual assessments are not shown." />
      <Async state={s}>
        {o && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2"><Stat label="Headcount" value={o.headcount} tone="butter" /><Stat label="Teams" value={o.teams.length} tone="sky" /></div>
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="card"><h2 className="mb-3 font-extrabold">Teams</h2>
                {o.teams.length === 0 ? <EmptyState title="No teams yet" /> : <ul className="divide-y divide-line">{o.teams.map((t) => <li key={t.id} className="flex items-center justify-between py-3"><div><div className="font-bold">{t.name}</div><div className="text-xs text-ink-soft">Managed by {t.manager || 'nobody yet'}</div></div><span className="text-sm font-bold">{t.members} people</span></li>)}</ul>}</section>
              <section className="card"><h2 className="mb-3 font-extrabold">People by job role</h2>
                <div role="img" aria-label="Bar chart of people per job role" style={{ height: 240 }}><ResponsiveContainer width="100%" height="100%"><BarChart data={roles}><CartesianGrid stroke="#E8E6F2" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B6882' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6B6882' }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: '#F3F1FC' }} contentStyle={{ borderRadius: 12, border: '1px solid #E8E6F2' }} /><Bar dataKey="value" name="People" fill="#F3DB7A" radius={[8, 8, 0, 0]} barSize={32} /></BarChart></ResponsiveContainer></div></section>
            </div>
          </div>
        )}
      </Async>
    </>
  )
}
