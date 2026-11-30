import useFetch from '../../api/useFetch'
import { Async, Badge, PageHeader } from '../../components/ui'
import { ROLE_ACCENT } from '../../config/nav'

export default function Roles() {
  const s = useFetch('/admin/roles')
  return (
    <>
      <PageHeader title="Roles and permissions" subtitle="Permissions are enforced by the backend on every request. Change a person's role from User management." />
      <Async state={s}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{(s.data || []).map((r) => (
          <section key={r.role} className="card">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{r.label}</h2><Badge tone={ROLE_ACCENT[r.role]}>{r.users} {r.users === 1 ? 'user' : 'users'}</Badge></div>
            <p className="mt-1 text-sm text-ink-soft">{r.summary}</p>
            <ul className="mt-3 space-y-1.5 text-sm">{r.permissions.map((p) => <li key={p} className="flex gap-2"><span className="text-mint-500">✓</span>{p}</li>)}</ul>
          </section>))}</div>
      </Async>
    </>
  )
}
