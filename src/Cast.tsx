import { useEffect, useRef } from 'react'
import rough from 'roughjs'

const gen = rough.generator()
type Pth = { d: string }
const stroke = (d: unknown): Pth[] => gen.toPaths(d as never) as Pth[]
const ro = (seed: number, w = 3.6, r = 1.3) => ({ seed, roughness: r, bowing: 1.1, stroke: 'currentColor', strokeWidth: w })

/** One shape: a flat ink fill (slightly off register, like a print) plus a heavy hand-drawn outline. */
function S({ d, seed, f = 0.2, w = 3.6, r = 1.3, dx = 5, dy = 4, closed = true }: { d: string; seed: number; f?: number; w?: number; r?: number; dx?: number; dy?: number; closed?: boolean }) {
  const o = stroke(gen.path(d, ro(seed, w, r)))
  return (
    <g>
      {closed && f > 0 && <path d={d} transform={`translate(${dx} ${dy})`} fill="currentColor" fillOpacity={f} />}
      {o.map((p, i) => <path key={i} d={p.d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />)}
    </g>
  )
}
const L = (d: string, seed: number, w = 3.4) => <S d={d} seed={seed} closed={false} w={w} r={1} />
const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`

function Eye({ x, y, rx = 22, ry = 26, p = 10, seed, k = 7 }: { x: number; y: number; rx?: number; ry?: number; p?: number; seed: number; k?: number }) {
  return (
    <g className="cs-eye">
      <path d={ell(x, y, rx, ry)} fill="var(--page)" />
      <S d={ell(x, y, rx, ry)} seed={seed} f={0} w={3} r={0.8} />
      <circle cx={x} cy={y} r={p} fill="currentColor" style={{ transform: `translate(calc(var(--px, 0) * ${k}px), calc(var(--py, 0) * ${k}px))` }} />
    </g>
  )
}

function usePointer(ref: React.RefObject<HTMLDivElement>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let tx = 0, ty = 0, x = 0, y = 0, last = -1e5, raf = 0
    const set = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect()
      tx = Math.max(-1, Math.min(1, (cx - (r.left + r.width / 2)) / (innerWidth / 2)))
      ty = Math.max(-1, Math.min(1, (cy - (r.top + r.height / 2)) / (innerHeight / 2)))
      last = performance.now()
    }
    const mm = (e: PointerEvent) => set(e.clientX, e.clientY)
    addEventListener('pointermove', mm)
    addEventListener('pointerdown', mm)
    const tick = (t: number) => {
      if (t - last > 2500) { tx = Math.sin(t / 2300) * 0.8; ty = Math.cos(t / 3100) * 0.5 }
      x += (tx - x) * 0.08; y += (ty - y) * 0.08
      el.style.setProperty('--px', x.toFixed(3))
      el.style.setProperty('--py', y.toFixed(3))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', mm); removeEventListener('pointerdown', mm) }
  }, [ref])
}

const spark = (x: number, y: number, s: number, seed: number, cls = '') => (
  <g transform={`translate(${x} ${y})`}><g className={`cs-tw ${cls}`}>{L(`M 0 ${-s} L 0 ${s} M ${-s} 0 L ${s} 0`, seed, 3)}</g></g>
)

export default function Cast({ mobile }: { mobile: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  usePointer(ref)
  return (
    <div ref={ref} className="h-full w-full text-[var(--ink)]">
      <svg viewBox={mobile ? '95 120 660 640' : '0 40 800 640'} preserveAspectRatio={mobile ? 'xMidYMax meet' : 'xMidYMid meet'} className="h-full w-full" fill="none" aria-hidden>
        {/* big flat sun-disc behind the cast */}
        <circle cx="400" cy="420" r="290" fill="currentColor" fillOpacity="0.1" />
        <g className="cs-drift"><S d={ell(400, 420, 290, 290)} seed={3} f={0} w={2.4} r={1.6} /></g>
        {/* ground */}
        {L('M 30 618 C 200 610, 420 626, 770 616', 5, 4)}
        {L('M 120 648 C 300 642, 520 652, 700 646', 6, 2.6)}
        {L('M 590 618 l -8 -16 M 596 618 l 2 -18 M 602 618 l 10 -14', 8, 2.6)}
        {L('M 60 618 l -6 -12 M 66 618 l 4 -14', 9, 2.6)}

        {/* pencil */}
        <g transform="translate(160 615) rotate(-5)"><g className="cs-bob" style={{ animationDelay: '-1.1s' }}>
          {L('M -18 -40 L -22 -4 M 18 -40 L 22 -4 M -34 -2 L -12 -2 M 12 -2 L 34 -2', 11)}
          <S d="M -40 -300 L 0 -376 L 40 -300 L 40 -44 L -40 -44 Z" seed={12} f={0.26} />
          <S d="M -40 -300 L 0 -376 L 40 -300 Z" seed={13} f={0.55} />
          <S d="M -40 -60 L 40 -60" seed={14} closed={false} w={3} />
          <Eye x={-14} y={-215} rx={14} ry={17} p={6.5} seed={15} k={4.5} />
          <Eye x={20} y={-215} rx={14} ry={17} p={6.5} seed={16} k={4.5} />
          {L('M -10 -178 Q 4 -162 18 -178', 17, 3)}
        </g></g>

        {/* the blob (hero) */}
        <g transform="translate(405 495)"><g className="cs-bob">
          <g className="cs-wave" style={{ transformOrigin: '118px 30px', transformBox: 'view-box' as never }}>
            {L('M 118 30 C 160 10, 182 -30, 188 -80', 21, 5)}
            <S d={ell(188, -98, 20, 22)} seed={22} f={0.4} w={3.4} />
          </g>
          {L('M -122 40 C -152 52, -166 70, -164 92', 23, 5)}
          <S d="M -135 72 C -158 -30, -90 -118, 0 -118 C 94 -118, 152 -30, 134 72 C 116 124, -112 124, -135 72 Z" seed={24} f={0.28} w={4.2} />
          {/* cap */}
          <S d="M -100 -88 L 0 -138 L 100 -88 L 0 -40 Z" seed={25} f={0.55} w={3.8} />
          <S d="M -52 -68 L -52 -44 C -24 -26, 28 -26, 54 -44 L 54 -68" seed={26} f={0.3} w={3.2} />
          <g className="cs-tassel">{L('M 100 -88 C 112 -66, 112 -46, 104 -22', 27, 3.4)}<circle cx="104" cy="-18" r="7" fill="currentColor" /></g>
          <Eye x={-42} y={-6} seed={28} />
          <Eye x={42} y={-6} seed={29} />
          <S d="M -26 50 Q 0 88 26 50 Z" seed={30} f={0.6} w={3.4} r={0.8} />
          <ellipse cx="-74" cy="38" rx="14" ry="9" fill="currentColor" fillOpacity="0.25" />
          <ellipse cx="74" cy="38" rx="14" ry="9" fill="currentColor" fillOpacity="0.25" />
        </g></g>

        {/* the book */}
        <g transform="translate(652 615) rotate(5)"><g className="cs-bob" style={{ animationDelay: '-2.2s' }}>
          {L('M -26 -34 L -30 -2 M 26 -34 L 30 -2 M -44 0 L -18 0 M 18 0 L 44 0', 31)}
          <S d="M -70 -214 L 70 -214 L 70 -34 L -70 -34 Z" seed={32} f={0.3} />
          <S d="M -70 -214 L -42 -214 L -42 -34 L -70 -34 Z" seed={33} f={0.55} w={3} />
          <S d="M 36 -214 L 36 -164 L 48 -178 L 60 -164 L 60 -214" seed={34} f={0.5} w={3} />
          <Eye x={-6} y={-130} rx={15} ry={19} p={7} seed={35} k={4.5} />
          <Eye x={32} y={-130} rx={15} ry={19} p={7} seed={36} k={4.5} />
          {L('M -2 -92 Q 14 -76 30 -92', 37, 3.2)}
        </g></g>

        {/* alarm clock, shakes now and then */}
        <g transform="translate(600 290)"><g className="cs-float"><g className="cs-shake">
          <S d={ell(-38, -56, 17, 17)} seed={41} f={0.5} w={3.2} />
          <S d={ell(38, -56, 17, 17)} seed={42} f={0.5} w={3.2} />
          {L('M -28 52 L -44 84 M 28 52 L 44 84', 43)}
          <S d={ell(0, 0, 62, 62)} seed={44} f={0.24} w={3.8} />
          <Eye x={-21} y={-10} rx={13} ry={16} p={6.5} seed={45} k={4} />
          <Eye x={21} y={-10} rx={13} ry={16} p={6.5} seed={46} k={4} />
          {L('M -13 24 Q 0 36 13 24', 47, 3.2)}
        </g></g></g>

        {/* bulb */}
        <g transform="translate(262 215)"><g className="cs-float" style={{ animationDelay: '-2.6s' }}>
          <S d={ell(0, 0, 40, 42)} seed={51} f={0.22} w={3.6} />
          <S d="M -17 38 L -17 62 L 17 62 L 17 38" seed={52} f={0.5} w={3.2} />
          <Eye x={-14} y={-4} rx={9} ry={11} p={4.5} seed={53} k={3} />
          <Eye x={14} y={-4} rx={9} ry={11} p={4.5} seed={54} k={3} />
          {L('M -8 16 Q 0 24 8 16', 55, 2.8)}
          <g className="cs-tw">{L('M 0 -62 L 0 -78 M -44 -44 L -56 -56 M 44 -44 L 56 -56', 56, 3)}</g>
        </g></g>

        {spark(110, 190, 14, 61)}
        {spark(430, 120, 12, 62, 'cs-d2')}
        {spark(710, 140, 16, 63, 'cs-d3')}
        {spark(740, 470, 11, 64, 'cs-d4')}
        <g className="cs-rise"><circle cx="520" cy="300" r="6" fill="currentColor" fillOpacity="0.5" /></g>
        <g className="cs-rise cs-d2"><circle cx="330" cy="330" r="5" fill="currentColor" fillOpacity="0.5" /></g>
        <g className="cs-rise cs-d3"><circle cx="80" cy="400" r="5" fill="currentColor" fillOpacity="0.5" /></g>
      </svg>
    </div>
  )
}
