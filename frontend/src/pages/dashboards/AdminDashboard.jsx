import { Link } from 'react-router-dom'
import useFetch from '../../api/useFetch'
import { ROLE_LABEL } from '../../config/nav'
import { Async, Badge, PageHeader, Stat, fmtDateTime } from '../../components/ui'

export default function AdminDashboard() {
  const s = useFetch('/dashboard/admin')
  const d = s.data
  return (
    <>
      <PageHeader title="System overview" subtitle="Accounts, activity and security events." />
      <Async state={s}>
        {d && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Users" value={d.totalUsers} tone="lav" />
              <Stat label="Active" value={d.activeUsers} tone="mint" />
              <Stat label="Deactivated" value={d.inactiveUsers} tone="gray" />
              <Stat label="Failed sign-ins (24h)" value={d.failedLogins24h} tone={d.failedLogins24h > 5 ? 'rose' : 'butter'} />
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <section className="card"><h2 className="mb-3 font-extrabold">Users by role</h2>
                <ul className="space-y-2 text-sm">{Object.entries(d.usersByRole).map(([r, n]) => <li key={r} className="flex justify-between"><span>{ROLE_LABEL[r]}</span><Badge tone="lav">{n}</Badge></li>)}</ul>
                <Link to="/admin/users" className="btn-soft mt-4 w-full">Manage users</Link></section>
              <section className="card lg:col-span-2"><div className="mb-3 flex items-center justify-between"><h2 className="font-extrabold">Recent activity</h2><Link className="btn-ghost" to="/admin/audit">View all</Link></div>
                <ul className="divide-y divide-line text-sm">{d.recentActivity.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span><span className="font-bold">{a.action.replaceAll('_', ' ').toLowerCase()}</span> <span className="text-ink-soft">{a.actor}</span></span><span className="text-xs text-ink-faint">{fmtDateTime(a.at)}</span></li>))}</ul></section>
            </div>
          </div>
        )}
      </Async>
    </>
  )
}
