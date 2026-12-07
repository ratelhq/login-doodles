import rough from 'roughjs'
import raw from './assets/sitting-reading.svg?raw'

const gen = rough.generator()
const INK = '#2b2b30'
const PINK = '#F0A4CC', GREEN = '#A8BC76', BLUE = '#95BAE8', BLUE2 = '#4A82CC', DBLUE = '#3b68a3'
const SKIN = '#F3D2B8', PAPER = '#fbfaf4'

type Pt = { d: string; stroke: string; fill?: string; w: number }
const out: Pt[] = []
let seed = 7
const o = (fill?: string, extra: object = {}) => ({ seed: seed++, roughness: 0.9, bowing: 1.1, stroke: INK, strokeWidth: 2.2, ...(fill ? { fill, fillStyle: 'solid' } : {}), ...extra })
function push(drawable: unknown) {
  ;(gen.toPaths(drawable as never) as { d: string; stroke: string; fill?: string; strokeWidth: number }[]).forEach((p) =>
    out.push({ d: p.d, stroke: p.stroke, fill: p.fill && p.fill !== 'none' ? p.fill : undefined, w: p.strokeWidth }))
}
const poly = (pts: number[][], fill?: string, e?: object) => push(gen.polygon(pts as never, o(fill, e) as never))
const rect = (x: number, y: number, w: number, h: number, fill?: string, e?: object) => push(gen.rectangle(x, y, w, h, o(fill, e) as never))
const ell = (x: number, y: number, w: number, h: number, fill?: string, e?: object) => push(gen.ellipse(x, y, w, h, o(fill, e) as never))
const line = (d: string, e?: object) => push(gen.path(d, o(undefined, e) as never))

// soft color blobs behind the scene (no outline)
ell(240, 290, 400, 360, 'rgba(149,186,232,.28)', { stroke: 'none' })
ell(380, 150, 170, 140, 'rgba(168,188,118,.34)', { stroke: 'none' })
ell(80, 400, 130, 120, 'rgba(240,164,204,.34)', { stroke: 'none' })

// floating calendar
rect(40, 86, 110, 96, PAPER)
rect(40, 86, 110, 24, PINK)
line('M 62 78 L 62 94 M 128 78 L 128 94')
;[0, 1, 2, 3].forEach((c) => [0, 1].forEach((r) => ell(60 + c * 22, 128 + r * 24, 6, 6, INK, { strokeWidth: 1 })))
line('M 124 150 L 130 158 L 142 142', { stroke: '#5d7430', strokeWidth: 3 })

// floating checklist
rect(300, 52, 140, 110, PAPER)
;[0, 1, 2].forEach((i) => {
  const y = 80 + i * 28
  rect(314, y - 8, 14, 14, i < 2 ? GREEN : undefined, { strokeWidth: 1.8 })
  if (i < 2) line(`M 316 ${y - 1} L 321 ${y + 4} L 327 ${y - 7}`, { strokeWidth: 2.4 })
  line(`M 340 ${y} L ${i === 1 ? 420 : 410} ${y}`, { strokeWidth: 2, stroke: '#9a9aa2' })
})

// lightbulb idea
ell(215, 96, 44, 48, BLUE)
rect(205, 117, 20, 14, '#cfcfd6', { strokeWidth: 1.8 })
line('M 192 70 L 184 62 M 215 64 L 215 54 M 238 70 L 246 62', { strokeWidth: 2.2 })

// sparkles
line('M 440 250 L 440 270 M 430 260 L 450 260', { strokeWidth: 2.2 })

const art = raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace('#FF5678', '#F0A4CC')

export default function Character({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 520" className={className} fill="none" aria-hidden>
      {out.map((p, i) => <path key={i} d={p.d} stroke={p.fill ? 'none' : p.stroke} fill={p.fill ?? 'none'} strokeWidth={p.w} strokeLinecap="round" strokeLinejoin="round" />)}
      <svg x="10" y="170" width="460" height="345" viewBox="0 0 1024 768" dangerouslySetInnerHTML={{ __html: art }} />
    </svg>
  )
}
