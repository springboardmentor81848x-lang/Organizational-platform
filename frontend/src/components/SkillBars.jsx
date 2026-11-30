import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { LEVELS, levelLabel } from '../config/nav'

const tick = { fontSize: 12, fill: '#6B6882' }
const LEVEL_TICKS = [0, 1, 2, 3, 4]

/** Horizontal bars of current vs required level (0–4). Rows: { name, current, required? }. */
export default function SkillBars({ rows, showRequired = true }) {
  const height = Math.max(180, rows.length * 44 + 60)
  return (
    <div role="img" aria-label="Chart of current skill levels compared with required levels" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 16 }} barGap={3}>
          <CartesianGrid stroke="#E8E6F2" horizontal={false} />
          <XAxis type="number" domain={[0, 4]} ticks={LEVEL_TICKS} tickFormatter={(v) => levelLabel(LEVELS[v]).slice(0, 3)} tick={tick} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={130} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip formatter={(v) => levelLabel(LEVELS[Math.round(v)])} cursor={{ fill: '#F3F1FC' }} contentStyle={{ borderRadius: 12, border: '1px solid #E8E6F2' }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="current" name="Current" fill="#9D90E0" radius={[0, 8, 8, 0]} barSize={12} />
          {showRequired && <Bar dataKey="required" name="Required" fill="#F4C4A8" radius={[0, 8, 8, 0]} barSize={12} />}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
