import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { NAV, ROLE_ACCENT, ROLE_LABEL } from '../config/nav'
import Icon from './Icon'

const ACCENT_BG = { lav: 'bg-lav-100 text-lav-600', sky: 'bg-sky-100 text-sky-500', mint: 'bg-mint-100 text-mint-500', peach: 'bg-peach-100 text-peach-500', butter: 'bg-butter-100 text-butter-500', rose: 'bg-rose-100 text-rose-500' }

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const items = NAV[user.role] || []
  const accent = ACCENT_BG[ROLE_ACCENT[user.role]]
  const initials = user.fullName.split(' ').map((p) => p[0]).slice(0, 2).join('')

  const sidebar = (
    <nav aria-label="Main" className="flex h-full flex-col gap-1 p-4">
      <div className="mb-6 flex items-center gap-3 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lav-100 text-xl" aria-hidden="true">🌱</span>
        <div className="leading-tight">
          <div className="text-sm font-extrabold">Knowledge Gap</div>
          <div className="text-xs text-ink-soft">Intelligence Platform</div>
        </div>
      </div>
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.to === '/dashboard' || i.to === '/team'} onClick={() => setOpen(false)}
          className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${isActive ? accent : 'text-ink-soft hover:bg-lav-50'}`}>
          <Icon name={i.icon} className="h-[18px] w-[18px]" />{i.label}
        </NavLink>
      ))}
      <div className="mt-auto rounded-xl2 bg-lav-50 p-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold ${accent}`}>{initials}</span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-bold">{user.fullName}</div>
            <div className="truncate text-xs text-ink-soft">{ROLE_LABEL[user.role]}</div>
          </div>
        </div>
        <button className="btn-ghost mt-3 w-full" onClick={() => { logout(); navigate('/login') }}>
          <Icon name="logout" className="h-4 w-4" />Sign out
        </button>
      </div>
    </nav>
  )

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-white lg:block"><div className="sticky top-0 h-screen overflow-y-auto">{sidebar}</div></aside>
      <header className="flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <span className="text-sm font-extrabold">🌱 Knowledge Gap</span>
        <button className="btn-ghost !p-2" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-ink/30" />
          <aside className="relative h-full w-72 max-w-[85%] bg-white" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
        </div>
      )}
      <main className="min-w-0 flex-1 p-4 sm:p-8"><div className="mx-auto max-w-6xl"><Outlet /></div></main>
    </div>
  )
}
