import { useMemo, useState } from 'react'
import useFetch from '../../api/useFetch'
import { Async, Badge, EmptyState, PageHeader, SearchBox, Table, fmtDateTime } from '../../components/ui'

const tone = (a) => (a.includes('FAILED') ? 'rose' : a.includes('ROLE') || a.includes('DEACTIVATED') ? 'peach' : a.startsWith('LOGIN') ? 'sky' : 'lav')

export default function AuditLogs() {
  const s = useFetch('/admin/audit')
  const [q, setQ] = useState('')
  const rows = useMemo(() => (s.data || []).filter((a) => `${a.action} ${a.actor} ${a.detail}`.toLowerCase().includes(q.toLowerCase())), [s.data, q])
  return (
    <>
      <PageHeader title="Audit logs" subtitle="The latest 200 security-relevant events. Message content and passwords are never recorded." />
      <div className="mb-4 w-full sm:w-72"><SearchBox value={q} onChange={setQ} placeholder="Search events" /></div>
      <Async state={s}>
        {rows.length === 0 ? <EmptyState title="No events match" /> : (
          <Table head={['When', 'Event', 'Who', 'Detail']}>{rows.map((a) => <tr key={a.id}><td className="td whitespace-nowrap text-ink-soft">{fmtDateTime(a.at)}</td><td className="td"><Badge tone={tone(a.action)}>{a.action.replaceAll('_', ' ').toLowerCase()}</Badge></td><td className="td">{a.actor || '—'}</td><td className="td text-ink-soft">{a.detail}</td></tr>)}</Table>
        )}
      </Async>
    </>
  )
}
