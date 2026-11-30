import { useMemo, useState } from 'react'
import useFetch from '../../api/useFetch'
import { ROLE_LABEL } from '../../config/nav'
import { Async, Badge, EmptyState, PageHeader, SearchBox, Table } from '../../components/ui'

export default function Directory() {
  const s = useFetch('/hr/directory')
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('all')
  const [role, setRole] = useState('all')
  const depts = useMemo(() => [...new Set((s.data || []).map((u) => u.departmentName).filter(Boolean))], [s.data])
  const rows = useMemo(() => (s.data || []).filter((u) =>
    (dept === 'all' || u.departmentName === dept) && (role === 'all' || u.role === role) &&
    `${u.fullName} ${u.email} ${u.jobTitle || ''}`.toLowerCase().includes(q.toLowerCase())), [s.data, q, dept, role])
  return (
    <>
      <PageHeader title="Employee directory" subtitle="Profile and organisation details only. Assessments and messages are not shown here." />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-full sm:w-64"><SearchBox value={q} onChange={setQ} placeholder="Search name, email or title" /></div>
        <select className="input w-auto" value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department"><option value="all">All departments</option>{depts.map((d) => <option key={d}>{d}</option>)}</select>
        <select className="input w-auto" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role"><option value="all">All roles</option>{Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <Async state={s}>
        {rows.length === 0 ? <EmptyState title="No people match" text="Clear a filter to see more." /> : (
          <Table head={['Name', 'Role', 'Department', 'Team', 'Job role', 'Status']}>
            {rows.map((u) => (
              <tr key={u.id}><td className="td"><div className="font-bold">{u.fullName}</div><div className="text-xs text-ink-soft">{u.jobTitle || u.email}</div></td>
                <td className="td">{ROLE_LABEL[u.role]}</td><td className="td">{u.departmentName || '—'}</td><td className="td">{u.teamName || '—'}</td><td className="td">{u.jobRoleName || '—'}</td>
                <td className="td"><Badge tone={u.active ? 'mint' : 'gray'}>{u.active ? 'Active' : 'Deactivated'}</Badge></td></tr>))}
          </Table>
        )}
      </Async>
    </>
  )
}
