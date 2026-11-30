import { useState } from 'react'
import api, { errorMessage } from '../../api/client'
import useFetch from '../../api/useFetch'
import { Async, EmptyState, LevelPill, PageHeader, fmtDate } from '../../components/ui'
import { useToast } from '../../components/Toast'

export default function SkillReviews() {
  const s = useFetch('/manager/reviews')
  const toast = useToast()
  const [busyId, setBusyId] = useState(null)

  const decide = async (item, approve) => {
    setBusyId(item.recordId)
    try { await api.post(`/manager/reviews/${item.recordId}`, { approve }); toast(approve ? 'Evidence approved' : 'Evidence rejected'); await s.reload() } catch (e) { toast(errorMessage(e)) } finally { setBusyId(null) }
  }

  return (
    <>
      <PageHeader title="Skill reviews" subtitle="Evidence your team members added to support their self-rated level." />
      <Async state={s} empty={<EmptyState title="Nothing to review" text="New evidence from your team shows up here." />}>
        <ul className="space-y-3">{(s.data || []).map((r) => (
          <li key={r.recordId} className="card flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 max-w-xl">
              <div className="flex flex-wrap items-center gap-2"><span className="font-extrabold">{r.employee}</span><span className="text-ink-soft">{r.skillName}</span><LevelPill level={r.level} /></div>
              <p className="mt-2 text-sm text-ink-soft">{r.evidence}</p><p className="mt-1 text-xs text-ink-faint">Added {fmtDate(r.updatedAt)}</p>
            </div>
            <div className="flex gap-2"><button className="btn-danger" disabled={busyId === r.recordId} onClick={() => decide(r, false)}>Reject</button><button className="btn-primary" disabled={busyId === r.recordId} onClick={() => decide(r, true)}>Approve</button></div>
          </li>))}</ul>
      </Async>
    </>
  )
}
