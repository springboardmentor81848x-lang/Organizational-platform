export default function AuthShell({ title, subtitle, children, aside }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-xl2 border border-line bg-white shadow-soft md:grid-cols-2">
        <div className="bg-lav-50 p-8 md:p-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-soft" aria-hidden="true">🌱</span>
          <h2 className="mt-6 text-2xl font-extrabold leading-snug">See where skills are strong, and where they can grow.</h2>
          <p className="mt-3 text-sm text-ink-soft">Compare skills with what each role needs, find the gaps, and choose the next step to learn.</p>
          {aside}
        </div>
        <div className="p-8 md:p-10">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}
