import rough from 'roughjs'

const gen = rough.generator()
type P = { d: string; kind: 'line' | 'fill' }

/** One hand-inked scene: a student reading, a stack of books, a lamp-bulb idea. One ink colour (--blue). */
function scene(): P[] {
  const out: P[] = []
  const o = { roughness: 1.1, bowing: 1.2, strokeWidth: 1.6, stroke: '#000' }
  const add = (d: unknown, kind: 'line' | 'fill' = 'line') =>
    (gen.toPaths(d as never) as { d: string }[]).forEach((q) => out.push({ d: q.d, kind }))
  const fillO = (seed: number, gap = 6, angle = -40) => ({ ...o, seed, fill: '#000', fillStyle: 'hachure', hachureGap: gap, hachureAngle: angle, fillWeight: 0.8, stroke: 'none' })
  let s = 3
  const line = (d: string) => add(gen.path(d, { ...o, seed: s++ }))
  const rect = (x: number, y: number, w: number, h: number, hatch = false) => {
    if (hatch) add(gen.rectangle(x + 2, y + 2, w - 4, h - 4, fillO(s++, 5) as never), 'fill')
    add(gen.rectangle(x, y, w, h, { ...o, seed: s++ }))
  }

  // ground
  line('M 22 176 C 90 173, 160 179, 298 175')
  // stack of books (right)
  rect(176, 154, 118, 21, true)
  line('M 186 154 L 186 175 M 194 154 L 194 175')
  rect(190, 132, 92, 22)
  line('M 270 132 L 270 154')
  rect(184, 112, 100, 20, true)
  line('M 194 112 L 194 132')
  // little plant / sprig on top
  line('M 262 112 C 262 100, 266 92, 272 86')
  line('M 266 100 C 258 98, 254 92, 254 86 C 262 86, 266 92, 266 100')
  line('M 270 92 C 276 90, 282 84, 282 78 C 274 78, 270 84, 270 92')

  // student: legs / body
  line('M 100 176 L 103 124 C 120 112, 146 112, 160 124 L 164 176')
  add(gen.path('M 100 176 L 103 124 C 120 112, 146 112, 160 124 L 164 176 Z', fillO(s++, 7, 50) as never), 'fill')
  // arms holding the open book
  line('M 106 130 C 100 146, 108 156, 124 156')
  line('M 156 130 C 162 146, 154 156, 138 156')
  // open book
  line('M 112 150 C 120 144, 128 146, 131 150 C 134 146, 142 144, 150 150 L 150 166 C 142 161, 134 162, 131 167 C 128 162, 120 161, 112 166 Z')
  line('M 131 150 L 131 167')
  // neck and head
  line('M 125 112 L 125 104 M 138 112 L 138 104')
  add(gen.ellipse(131, 82, 38, 42, { ...o, seed: s++ }))
  // hair fringe
  line('M 113 76 C 118 64, 134 60, 148 70')
  // eyes (looking down) and smile
  line('M 122 84 L 124 84')
  line('M 139 84 L 141 84')
  line('M 124 94 C 128 98, 135 98, 139 94')
  // graduation cap
  add(gen.polygon([[96, 62], [131, 48], [166, 62], [131, 76]], { ...o, seed: s++ }))
  add(gen.polygon([[96, 62], [131, 48], [166, 62], [131, 76]], fillO(s++, 5, 35) as never), 'fill')
  line('M 115 69 L 115 78 C 125 84, 138 84, 147 78 L 147 66')
  // tassel
  line('M 166 62 C 170 70, 170 78, 168 86')
  line('M 168 86 L 166 94 M 168 86 L 170 94')

  // idea bulb above books
  line('M 232 70 C 220 60, 222 44, 234 40 C 246 36, 256 46, 252 58 C 250 64, 246 66, 246 72 L 236 72 C 236 72, 233 71, 232 70')
  line('M 236 77 L 246 77 M 238 82 L 244 82')
  // rays
  line('M 207 38 L 214 44 M 232 22 L 233 30 M 258 26 L 253 33 M 266 48 L 273 50')
  // sparkles and a doodle loop
  line('M 60 66 L 60 80 M 53 73 L 67 73')
  line('M 44 128 L 44 136 M 40 132 L 48 132')
  line('M 190 84 C 196 76, 204 78, 200 86 C 196 92, 188 90, 192 82')
  line('M 270 130 L 270 130')
  return out
}

const paths = scene()

export default function Hero({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 190" className={`hero-ink ${className}`} fill="none" aria-hidden>
      {paths.map((p, i) => p.kind === 'fill'
        ? <path key={i} d={p.d} style={{ stroke: 'var(--blue)' }} strokeOpacity={0.3} strokeWidth={0.9} strokeLinecap="round" />
        : <path key={i} d={p.d} pathLength={1} className="hero-stroke" style={{ stroke: 'var(--blue)', animationDelay: `${0.15 + i * 0.03}s` }} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  )
}
