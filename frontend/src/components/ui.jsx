import { useEffect } from 'react'
import { levelLabel } from '../config/nav'
import Icon from './Icon'

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 max-w-prose text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

const TONES = {
  lav: 'bg-lav-100 text-lav-600', mint: 'bg-mint-100 text-mint-500', peach: 'bg-peach-100 text-peach-500',
  butter: 'bg-butter-100 text-butter-500', sky: 'bg-sky-100 text-sky-500', rose: 'bg-rose-100 text-rose-500',
  gray: 'bg-line text-ink-soft',
}

export function Badge({ tone = 'gray', children }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${TONES[tone]}`}>{children}</span>
}

const LEVEL_TONE = { UNAWARE: 'gray', BEGINNER: 'peach', INTERMEDIATE: 'butter', ADVANCED: 'sky', EXPERT: 'mint' }
export const LEVEL_COLOR = { UNAWARE: '#E8E6F2', BEGINNER: '#FFE0D0', INTERMEDIATE: '#FDF0B8', ADVANCED: '#D6E8F8', EXPERT: '#D6F0E4' }

export function LevelPill({ level }) {
  return <Badge tone={LEVEL_TONE[level] || 'gray'}>{levelLabel(level)}</Badge>
}

const REVIEW_TONE = { PENDING: 'butter', APPROVED: 'mint', REJECTED: 'rose' }
export function ReviewBadge({ status }) {
  if (!status || status === 'NONE') return null
  return <Badge tone={REVIEW_TONE[status]}>{status === 'PENDING' ? 'Awaiting review' : levelLabel(status)}</Badge>
}

export function Stat({ label, value, hint, tone = 'lav' }) {
  return (
    <div className="card">
      <div className={`mb-3 h-2 w-10 rounded-full ${TONES[tone].split(' ')[0]}`} />
      <div className="text-3xl font-extrabold">{value}</div>
      <div className="mt-1 text-sm font-semibold text-ink-soft">{label}</div>
      {hint && <div className="mt-1 text-xs text-ink-faint">{hint}</div>}
    </div>
  )
}

export function Spinner({ label = 'Loading…' }) {
  return <div role="status" className="flex items-center gap-3 p-6 text-sm text-ink-soft"><span className="h-4 w-4 animate-spin rounded-full border-2 border-lav-200 border-t-lav-500" />{label}</div>
}

export function ErrorNote({ message, onRetry }) {
  if (!message) return null
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-500">
      <span>{message}</span>
      {onRetry && <button className="btn-danger" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="rounded-xl2 border border-dashed border-lav-200 bg-lav-50/50 p-8 text-center">
      <p className="font-bold">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/** Renders loading, error and empty states around a fetch result. */
export function Async({ state, empty, children }) {
  if (state.loading) return <Spinner />
  if (state.error) return <ErrorNote message={state.error} onRetry={state.reload} />
  if (empty && state.data && (Array.isArray(state.data) ? state.data.length === 0 : false)) return empty
  return children
}

export function Field({ label, error, children, htmlFor }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  )
}

export function SearchBox({ value, onChange, placeholder = 'Search' }) {
  return (
    <div className="relative">
      <Icon name="search" className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-faint" />
      <input className="input pl-9" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  )
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 sm:items-center" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg rounded-xl2 bg-white p-6 shadow-soft" onMouseDown={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button className="btn-ghost !p-2" onClick={onClose} aria-label="Close"><Icon name="x" className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Table({ head, children }) {
  return (
    <div className="overflow-x-auto rounded-xl2 border border-line bg-white shadow-soft">
      <table className="w-full min-w-[560px]">
        <thead className="border-b border-line bg-lav-50/60"><tr>{head.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  )
}

export const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
export const fmtDateTime = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')
