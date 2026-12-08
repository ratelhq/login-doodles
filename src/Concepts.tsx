import { useEffect, useMemo, useRef } from 'react'
import rough from 'roughjs'
import { Alarm, Blob, Book, Bulb, Calc, Calendar, Cap, Mug, Pencil, Plane } from './shapes'

const gen = rough.generator()
type Pth = { d: string; fill?: string }
const paths = (d: unknown): Pth[] => (gen.toPaths(d as never) as Pth[]).map((p) => ({ d: p.d, fill: p.fill && p.fill !== 'none' ? p.fill : undefined }))
const ro = (seed: number, extra: object = {}) => ({ seed, roughness: 1.2, bowing: 1.1, stroke: 'currentColor', strokeWidth: 2.2, ...extra })
const Ink = ({ d, w = 2.2, o = 1 }: { d: Pth[]; w?: number; o?: number }) => (
  <g opacity={o}>{d.map((p, i) => <path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.fill ? 'none' : 'currentColor'} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />)}</g>
)
const hatch = { fill: 'currentColor', fillStyle: 'hachure', hachureGap: 7, fillWeight: 1, hachureAngle: -40, stroke: 'none' }
const slot = (x: number, y: number, w: number, node: React.ReactNode, cls = '') => (
  <svg x={x} y={y} width={w} height={w} overflow="visible" className={cls}>{node}</svg>
)

/* ============================ A: living scene ============================ */
const A = (() => {
  const sunRays = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2, r1 = 50, r2 = i % 2 ? 62 : 70
    return `M ${Math.cos(a) * r1} ${Math.sin(a) * r1} L ${Math.cos(a) * r2} ${Math.sin(a) * r2}`
  })
  return {
    sun: paths(gen.circle(0, 0, 76, ro(3))),
    rays: sunRays.map((d, i) => paths(gen.path(d, ro(10 + i, { roughness: 0.8 })))),
    cloud1: paths(gen.path('M 0 40 C -6 20, 22 12, 34 24 C 44 4, 80 6, 82 28 C 104 26, 112 46, 94 52 L 8 52 C -4 52, -6 44, 0 40 Z', ro(21))),
    cloud2: paths(gen.path('M 0 30 C -4 14, 18 8, 28 18 C 38 2, 66 6, 68 24 C 84 24, 90 38, 76 42 L 6 42 C -4 42, -6 34, 0 30 Z', ro(22))),
    hills: paths(gen.path('M -20 470 C 80 410, 190 400, 300 445 C 400 480, 520 420, 640 430 C 720 438, 800 450, 840 440', ro(31, { roughness: 1.5 }))),
    ground: paths(gen.path('M -20 520 C 200 512, 420 526, 840 516', ro(32, { roughness: 1.6 }))),
    ground2: paths(gen.path('M 60 556 C 240 550, 480 560, 760 552', ro(33, { roughness: 1.8, strokeWidth: 1.6 }))),
    school: paths(gen.rectangle(110, 360, 190, 112, ro(41))),
    schoolFill: paths(gen.rectangle(118, 368, 174, 96, { ...ro(42), ...hatch, hachureGap: 14 })),
    roof: paths(gen.polygon([[96, 362], [205, 296], [314, 362]], ro(43))),
    door: paths(gen.rectangle(190, 410, 30, 62, ro(44))),
    win1: paths(gen.rectangle(138, 392, 30, 28, ro(45))),
    win2: paths(gen.rectangle(244, 392, 30, 28, ro(46))),
    pole: paths(gen.line(205, 296, 205, 232, ro(47, { roughness: 0.8 }))),
    flag: paths(gen.path('M 205 234 C 222 226, 236 244, 256 236 L 256 258 C 236 266, 222 250, 205 258 Z', ro(48))),
    trunk: paths(gen.path('M 650 520 C 652 480, 646 450, 650 410 M 664 520 C 664 480, 668 450, 662 412', ro(51))),
    crown: paths(gen.ellipse(656, 372, 112, 100, ro(52, { roughness: 1.6 }))),
    crownH: paths(gen.ellipse(656, 372, 92, 80, { ...ro(53), ...hatch, hachureGap: 9 })),
    path: paths(gen.path('M 205 472 C 220 500, 300 510, 360 520', ro(54, { strokeDasharray: '2 10', roughness: 0.6 }))),
    bird: paths(gen.path('M 0 6 C 6 -4, 12 -2, 14 6 C 16 -2, 24 -4, 30 6', ro(61, { roughness: 0.8, strokeWidth: 2 }))),
    scribble: paths(gen.path('M 330 300 C 360 280, 380 320, 410 296 S 450 300, 480 286', ro(62, { roughness: 1.4, strokeWidth: 2 }))),
  }
})()
export function SceneA({ mobile }: { mobile: boolean }) {
  return (
    <svg viewBox={mobile ? '0 -30 800 670' : '0 -150 800 790'} preserveAspectRatio={mobile ? 'xMidYMax slice' : 'xMidYMid meet'} className="live h-full w-full text-[var(--ink)]" fill="none" aria-hidden>
      <g transform="translate(620 20)">
        <g className="sc-rays"><g>{A.rays.map((r, i) => <Ink key={i} d={r} w={2.4} />)}</g></g>
        <Ink d={A.sun} w={2.4} />
      </g>
      <g className="sc-cloud" style={{ ['--dx' as string]: '70px' }}><g transform="translate(60 0) scale(1.4)"><Ink d={A.cloud1} w={2} o={0.8} /></g></g>
      <g className="sc-cloud sc-slow" style={{ ['--dx' as string]: '-60px' }}><g transform="translate(400 -70) scale(1.2)"><Ink d={A.cloud2} w={2} o={0.7} /></g></g>
      <g className="sc-bird" style={{ ['--bx' as string]: '640px' }}><g transform="translate(-60 90)"><Ink d={A.bird} /></g></g>
      <g className="sc-bird sc-b2" style={{ ['--bx' as string]: '640px' }}><g transform="translate(-60 50) scale(.7)"><Ink d={A.bird} /></g></g>
      <Ink d={A.hills} w={2.2} o={0.7} />
      <Ink d={A.ground} /><Ink d={A.ground2} o={0.5} />
      {/* school */}
      <Ink d={A.schoolFill} w={1} o={0.3} /><Ink d={A.school} /><Ink d={A.roof} /><Ink d={A.door} /><Ink d={A.win1} /><Ink d={A.win2} /><Ink d={A.pole} w={2} />
      <g className="sc-flag"><Ink d={A.flag} w={2} /></g>
      <Ink d={A.path} w={2} o={0.8} />
      {/* tree */}
      <Ink d={A.trunk} />
      <g className="sc-tree"><Ink d={A.crownH} w={1} o={0.3} /><Ink d={A.crown} /></g>
      {/* cast */}
      {slot(318, 372, 170, <Blob />, 'sc-bob')}
      {slot(496, 452, 112, <Book />, '')}
      {slot(236, 214, 74, <Cap />, 'sc-float')}
      {slot(430, 150, 76, <Bulb />, 'sc-float sc-d2')}
      {slot(110, 190, 70, <Calendar />, 'sc-float sc-d3')}
      {slot(560, 228, 70, <Alarm />, 'sc-float sc-d4')}
      {slot(214, 478, 56, <Mug />, '')}
      <g className="sc-plane">{slot(0, 150, 64, <Plane />)}</g>
      <g className="sc-draw"><Ink d={A.scribble} w={2} o={0.8} /></g>
    </svg>
  )
}

/* ====================== B: cursor-reactive character ===================== */
function usePointer(ref: React.RefObject<HTMLDivElement>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let tx = 0, ty = 0, x = 0, y = 0, last = 0, raf = 0
    const set = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect()
      tx = Math.max(-1, Math.min(1, ((cx - r.left) / r.width - 0.5) * 2))
      ty = Math.max(-1, Math.min(1, ((cy - r.top) / r.height - 0.5) * 2))
      el.style.setProperty('--mx', `${cx - r.left}px`)
      el.style.setProperty('--my', `${cy - r.top}px`)
      last = performance.now()
    }
    const mm = (e: PointerEvent) => set(e.clientX, e.clientY)
    addEventListener('pointermove', mm)
    addEventListener('pointerdown', mm)
    const tick = (t: number) => {
      if (t - last > 2500) { tx = Math.sin(t / 2300) * 0.8; ty = Math.cos(t / 3100) * 0.6 }
      x += (tx - x) * 0.07; y += (ty - y) * 0.07
      el.style.setProperty('--px', x.toFixed(3))
      el.style.setProperty('--py', y.toFixed(3))
      if (t - last > 2500) { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${(x / 2 + 0.5) * r.width}px`); el.style.setProperty('--my', `${(y / 2 + 0.5) * r.height}px`) }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', mm); removeEventListener('pointerdown', mm) }
  }, [ref])
}
const Bd = (() => ({
  body: paths(gen.path('M 120 330 C 90 220, 150 140, 250 140 C 360 140, 420 230, 390 330 C 370 400, 150 410, 120 330 Z', ro(101, { roughness: 1.4, strokeWidth: 3 }))),
  body2: paths(gen.path('M 140 322 C 120 240, 168 170, 250 170 C 340 170, 384 240, 366 322 C 350 372, 160 376, 140 322 Z', { ...ro(102), ...hatch, hachureGap: 9 })),
  eyeL: paths(gen.ellipse(205, 250, 46, 54, ro(103, { strokeWidth: 2.6 }))),
  eyeR: paths(gen.ellipse(300, 250, 46, 54, ro(104, { strokeWidth: 2.6 }))),
  mouth: paths(gen.path('M 222 306 C 240 326, 268 326, 284 304', ro(105, { strokeWidth: 3, roughness: 0.9 }))),
  cap1: paths(gen.polygon([[160, 150], [262, 108], [364, 150], [262, 192]], ro(106, { strokeWidth: 3 }))),
  cap2: paths(gen.polygon([[160, 150], [262, 108], [364, 150], [262, 192]], { ...ro(107), ...hatch, hachureGap: 6 })),
  cap3: paths(gen.path('M 208 172 L 208 198 C 232 214, 290 214, 316 198 L 316 172', ro(108))),
  tassel: paths(gen.path('M 364 150 C 372 176, 372 200, 366 224', ro(109))),
  arcs: [0, 1, 2].map((i) => paths(gen.arc(256, 260, 520 + i * 90, 520 + i * 90, Math.PI * 1.15, Math.PI * 1.85, false, ro(110 + i, { roughness: 1.8, strokeWidth: 1.4, strokeLineDash: [3, 12] } as object)))),
}))()
const layer = (cls: string, d: number, children: React.ReactNode) => (
  <g className={cls} style={{ transform: `translate3d(calc(var(--px, 0) * ${d}px), calc(var(--py, 0) * ${d}px), 0)` }}>{children}</g>
)
export function SceneB({ mobile, className = '' }: { mobile: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  usePointer(ref)
  return (
    <div ref={ref} className={`relative h-full w-full overflow-hidden text-[var(--ink)] ${className}`}>
      <div className="pointer-events-none absolute inset-0 opacity-70" style={{ backgroundImage: 'radial-gradient(currentColor 1.2px, transparent 1.4px)', backgroundSize: '26px 26px', WebkitMaskImage: 'radial-gradient(circle 170px at var(--mx, 50%) var(--my, 50%), #000 0%, transparent 100%)', maskImage: 'radial-gradient(circle 170px at var(--mx, 50%) var(--my, 50%), #000 0%, transparent 100%)' }} />
      <svg viewBox={mobile ? '0 40 800 560' : '0 0 800 640'} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
        {layer('', -10, <g opacity={0.6}>{Bd.arcs.map((a, i) => <Ink key={i} d={a} w={1.4} o={0.5} />)}</g>)}
        {layer('', 14, <>
          {slot(90, 120, 90, <Book />, 'sc-float')}
          {slot(620, 110, 84, <Bulb />, 'sc-float sc-d2')}
          {slot(110, 440, 84, <Calendar />, 'sc-float sc-d3')}
        </>)}
        {/* the character */}
        <g transform="translate(150 70) scale(1)">
          <g style={{ transform: 'translate3d(calc(var(--px, 0) * 12px), calc(var(--py, 0) * 8px), 0)' }} className="sc-bob">
            <Ink d={Bd.body2} w={1} o={0.3} /><Ink d={Bd.body} w={3} />
            <Ink d={Bd.eyeL} w={2.6} /><Ink d={Bd.eyeR} w={2.6} />
            <g className="sc-eyes">
              <circle cx="205" cy="250" r="14" fill="currentColor" style={{ transform: 'translate3d(calc(var(--px, 0) * 15px), calc(var(--py, 0) * 18px), 0)' }} />
              <circle cx="300" cy="250" r="14" fill="currentColor" style={{ transform: 'translate3d(calc(var(--px, 0) * 15px), calc(var(--py, 0) * 18px), 0)' }} />
            </g>
            <Ink d={Bd.mouth} w={3} />
            <g style={{ transformOrigin: '262px 150px', transform: 'rotate(calc(var(--px, 0) * 5deg))' }}>
              <Ink d={Bd.cap2} w={1} o={0.35} /><Ink d={Bd.cap1} w={3} /><Ink d={Bd.cap3} w={2.4} /><Ink d={Bd.tassel} w={2.4} />
            </g>
          </g>
        </g>
        {layer('', 46, <>
          {slot(60, 290, 74, <Pencil />, 'sc-float sc-d4')}
          {slot(650, 300, 80, <Alarm />, 'sc-float')}
          {slot(600, 470, 70, <Mug />, 'sc-float sc-d2')}
          {slot(250, 500, 70, <Calc />, 'sc-float sc-d3')}
        </>)}
      </svg>
    </div>
  )
}

/* ====================== C: timetable that organizes itself =============== */
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven']
const BLOCKS: [number, number, number, string, 'h' | 'x' | 'o' | 's'][] = [
  [0, 0, 2, 'Maths', 'h'], [1, 0, 1, 'Physique', 'o'], [2, 1, 2, 'Chimie', 'x'], [3, 0, 1, 'Quiz', 's'],
  [4, 1, 2, 'Projet', 'h'], [1, 2, 2, 'Révision', 'o'], [0, 3, 1, 'Exam', 'x'], [3, 2, 2, 'Anglais', 's'],
  [2, 4, 1, 'Sport', 'o'], [4, 4, 1, 'Quiz', 'h'], [0, 5, 2, 'Labo', 's'], [3, 5, 1, 'Pause', 'o'],
]
function useTimetable(W: number, H: number, rows: number) {
  return useMemo(() => {
    const L = W < 700 ? 14 : 70, T = W < 700 ? 140 : 130, cw = (W - L - 20) / 5, rh = (H - T - 30) / rows
    const grid: Pth[][] = []
    for (let c = 0; c <= 5; c++) grid.push(paths(gen.line(L + c * cw, T - 20, L + c * cw + (c % 2 ? 2 : -2), H - 20, ro(200 + c, { roughness: 1.4, strokeWidth: 1.5 }))))
    for (let r = 0; r <= rows; r++) grid.push(paths(gen.line(L - 6, T + r * rh, W - 14, T + r * rh + (r % 2 ? 3 : -3), ro(220 + r, { roughness: 1.4, strokeWidth: 1.5 }))))
    const blocks = BLOCKS.filter((b) => b[1] + b[2] <= rows).map(([c, r, span, label, kind], i) => {
      const x = L + c * cw + 6, y = T + r * rh + 6, w = cw - 12, h = span * rh - 12
      const fill = kind === 'h' ? { fill: 'currentColor', fillStyle: 'hachure', hachureGap: 8, fillWeight: 1, hachureAngle: -40 }
        : kind === 'x' ? { fill: 'currentColor', fillStyle: 'cross-hatch', hachureGap: 12, fillWeight: 0.8 }
        : kind === 's' ? { fill: 'currentColor', fillStyle: 'dots', hachureGap: 8, fillWeight: 1.6 } : {}
      return { x, y, w, h, label, d: paths(gen.rectangle(x, y, w, h, { ...ro(300 + i, { roughness: 1.3, strokeWidth: 2.2 }), ...fill, ...(kind === 'o' ? {} : {}) })), i }
    })
    return { grid, blocks, L, T, cw, rh }
  }, [W, H, rows])
}
export function SceneC({ mobile }: { mobile: boolean }) {
  const W = mobile ? 430 : 1200, H = mobile ? 900 : 780, rows = mobile ? 8 : 6
  const t = useTimetable(W, H, rows)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full text-[var(--ink)]" fill="none" aria-hidden>
      <g className="sc-grid">{t.grid.map((g, i) => <Ink key={i} d={g} w={1.4} o={0.35} />)}</g>
      {DAYS.map((d, i) => <text key={d} x={t.L + i * t.cw + t.cw / 2} y={t.T - 34} textAnchor="middle" fontFamily="Caveat, cursive" fontSize={mobile ? 26 : 32} fill="currentColor" opacity={0.7}>{d}</text>)}
      {t.blocks.map((b) => {
        const a = (b.i * 137) % 360, dx = Math.cos(a) * 420, dy = Math.sin(a) * 320
        return (
          <g key={b.i} className="sc-block" style={{ ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px`, ['--r' as string]: `${(b.i % 2 ? 1 : -1) * (14 + (b.i % 4) * 8)}deg`, animationDelay: `${0.25 + b.i * 0.16}s` }}>
            <Ink d={b.d} w={2.2} o={0.9} />
            <text x={b.x + 14} y={b.y + 32} fontFamily="Caveat, cursive" fontSize={mobile ? 22 : 28} fill="currentColor" style={{ paintOrder: 'stroke' }} stroke="var(--panel2)" strokeWidth={5}>{b.label}</text>
          </g>
        )
      })}
    </svg>
  )
}
