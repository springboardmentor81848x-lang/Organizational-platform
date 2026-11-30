import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import useFetch from '../../api/useFetch'
import { Async, PageHeader, Stat } from '../../components/ui'

const PALETTE = ['#9D90E0', '#8FD0B5', '#F4C4A8', '#F3DB7A', '#8DBBE6', '#EDA5BC', '#C9C2EE']
const toRows = (o) => Object.entries(o || {}).map(([name, value]) => ({ name, value }))

export default function HrDashboard() {
  const s = useFetch('/dashboard/hr')
  const d = s.data
  return (
    <>
      <PageHeader title="Workforce overview" subtitle="Competency framework coverage and headcount across the organisation." />
      <Async state={s}>
        {d && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Active employees" value={d.employees} tone="lav" />
              <Stat label="Skills in catalogue" value={d.skills} tone="mint" />
              <Stat label="Job roles" value={d.jobRoles} tone="sky" />
              <Stat label="Roles with requirements" value={`${d.rolesWithRequirements}/${d.jobRoles}`} tone="peach" />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="card"><h2 className="mb-3 font-extrabold">Skills by category</h2>
                <div role="img" aria-label="Pie chart of skills per category" style={{ height: 260 }}><ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={toRows(d.skillsByCategory)} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} label={({ name }) => name}>{toRows(d.skillsByCategory).map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E8E6F2' }} /></PieChart>
                </ResponsiveContainer></div></section>
              <section className="card"><h2 className="mb-3 font-extrabold">Employees by department</h2>
                <div role="img" aria-label="Bar chart of employees per department" style={{ height: 260 }}><ResponsiveContainer width="100%" height="100%">
                  <BarChart data={toRows(d.employeesByDepartment)}><CartesianGrid stroke="#E8E6F2" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B6882' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6B6882' }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: '#F3F1FC' }} contentStyle={{ borderRadius: 12, border: '1px solid #E8E6F2' }} /><Bar dataKey="value" name="Employees" fill="#9D90E0" radius={[8, 8, 0, 0]} barSize={32} /></BarChart>
                </ResponsiveContainer></div></section>
            </div>
          </div>
        )}
      </Async>
    </>
  )
}
