// One reading over time: a line, its latest value, and a finger on it reads any day. The same numbers are in a table under it.
import { useId, useRef, useState } from 'react'

export interface TrendPoint { day: string; v: number; note?: string }
const W = 340, H = 150, L = 4, R = 40, T = 12, B = 22
const short = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
const DAY = 86_400_000, at = (d: string) => Date.parse(d + 'T12:00:00Z') / DAY

export function Trend({ points, unit, name, min, max, usual, fmt = (v) => `${v}${unit}` }: { points: TrendPoint[]; unit: string; name: string; min?: number; max?: number; /** your own usual, drawn as a dashed line */ usual?: number | null; fmt?: (v: number) => string }) {
  const [on, setOn] = useState<number | null>(null), box = useRef<SVGSVGElement>(null), id = useId()
  if (points.length < 2) return points.length ? <p className="body-say">One reading so far, on {short(points[0].day)}. The line starts with the second.</p> : null
  const vs = [...points.map((p) => p.v), ...(usual != null ? [usual] : [])], lo0 = min ?? Math.min(...vs), hi0 = max ?? Math.max(...vs), room = min === undefined || max === undefined ? Math.max((hi0 - lo0) * 0.12, Math.abs(hi0) * 0.01, 0.01) : 0
  const lo = min ?? lo0 - room, hi = max ?? hi0 + room, a = at(points[0].day), z = at(points[points.length - 1].day), x = (d: string) => L + ((at(d) - a) / Math.max(1, z - a)) * (W - L - R), y = (v: number) => T + (1 - (v - lo) / Math.max(1e-9, hi - lo)) * (H - T - B)
  // a gap longer than a week is a gap, not a line across it
  const d = points.map((p, i) => `${i === 0 || at(p.day) - at(points[i - 1].day) > 7 ? 'M' : 'L'}${x(p.day).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ')
  const pick = (clientX: number) => { const r = box.current?.getBoundingClientRect(); if (!r) return; const px = ((clientX - r.left) / r.width) * W; let best = 0; points.forEach((p, i) => { if (Math.abs(x(p.day) - px) < Math.abs(x(points[best].day) - px)) best = i }); setOn(best) }
  const i = on ?? points.length - 1, p = points[i]
  return (
    <figure className="trend">
      <figcaption aria-live="polite"><b>{fmt(p.v)}</b> <span>{short(p.day)}{p.note ? ` · ${p.note}` : ''}</span></figcaption>
      <svg ref={box} viewBox={`0 0 ${W} ${H}`} role="slider" tabIndex={0} aria-label={name} aria-valuemin={0} aria-valuemax={points.length - 1} aria-valuenow={i} aria-valuetext={`${short(p.day)}: ${fmt(p.v)}`} aria-describedby={id}
        onPointerDown={(e) => pick(e.clientX)} onPointerMove={(e) => { if (e.pointerType === 'mouse' || e.buttons) pick(e.clientX) }} onPointerLeave={() => setOn(null)}
        onKeyDown={(e) => { const s = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (s) { e.preventDefault(); setOn(Math.max(0, Math.min(points.length - 1, i + s))) } }}>
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} className="t-axis" />
        {usual != null && <><line x1={L} x2={W - R} y1={y(usual)} y2={y(usual)} className="t-usual" /><text x={W - R + 4} y={y(usual) + 4}>usual</text></>}
        <path d={d} className="t-line" />
        {on !== null && <line x1={x(p.day)} x2={x(p.day)} y1={T} y2={H - B} className="t-hair" />}
        <circle cx={x(p.day)} cy={y(p.v)} r="5" className="t-dot" />
        <text x={L} y={H - 6}>{short(points[0].day)}</text><text x={W - R} y={H - 6} textAnchor="end">{short(points[points.length - 1].day)}</text>
      </svg>
      <details id={id}><summary>All readings</summary><table><tbody>{[...points].reverse().map((q) => <tr key={q.day}><th scope="row">{short(q.day)}</th><td>{fmt(q.v)}</td></tr>)}</tbody></table></details>
    </figure>
  )
}
