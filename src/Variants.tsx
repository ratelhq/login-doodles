import { useEffect, useMemo, useRef } from 'react'

const mix = (a: string, b: string, p: number) => `color-mix(in srgb, ${a} ${p}%, ${b})`

/* 1. mesh gradient with slow drift */
export function Aurora() {
  const blob = (cls: string, bg: string, size: string, pos: React.CSSProperties) => (
    <div className={`au ${cls}`} style={{ width: size, height: size, background: `radial-gradient(circle at 50% 50%, ${bg} 0%, transparent 66%)`, ...pos }} />
  )
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: 'var(--page)' }}>
      {blob('au-1', mix('var(--ink)', 'transparent', 85), '78vmax', { left: '-18%', top: '-30%' })}
      {blob('au-2', mix('var(--ink2)', 'transparent', 80), '70vmax', { right: '-20%', top: '10%' })}
      {blob('au-3', mix('var(--ink)', 'transparent', 55), '62vmax', { left: '18%', bottom: '-42%' })}
      {blob('au-4', mix('var(--ink2)', 'transparent', 50), '40vmax', { left: '48%', top: '-12%' })}
      <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(currentColor 1px, transparent 1.2px)', backgroundSize: '22px 22px', color: 'var(--fg)' }} />
    </div>
  )
}

/* 2. isometric timetable skyline on a ground plane, animated by rAF */
export function Iso({ mobile }: { mobile: boolean }) {
  const TW = 58, TH = 33, SL = 16
  const H = [[40, 90, 150, 70, 30], [80, 30, 110, 190, 90], [150, 120, 50, 100, 60], [60, 170, 90, 40, 120], [30, 70, 140, 80, 50]]
  const cols = useMemo(() => {
    const out: { i: number; j: number; h: number }[] = []
    for (let s = 0; s <= 8; s++) for (let i = 0; i < 5; i++) { const j = s - i; if (j >= 0 && j < 5) out.push({ i, j, h: H[i][j] }) }
    return out
  }, [])
  const refs = useRef<Record<string, SVGElement | null>>({})
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const t0 = performance.now()
    const P = (a: number[][]) => a.map((p) => p.join(',')).join(' ')
    const frame = (now: number) => {
      const t = (now - t0) / 1000
      for (const { i, j, h } of cols) {
        const k = `${i}${j}`
        const today = i === 2 && j === 3
        const grow = reduce ? 1 : Math.min(1, Math.max(0, (t - (i + j) * 0.09) / 1.1))
        const ease = 1 - Math.pow(1 - grow, 3)
        const w = reduce ? 0 : Math.sin(t * 0.85 - (i + j) * 0.75 + h * 0.013)
        const hh = Math.max(6, h * ease * (0.8 + 0.2 * w + (today ? 0.06 * Math.sin(t * 2.4) : 0)))
        const cx = (i - j) * TW, by = (i + j) * TH + 30
        const ty = by - hh
        const set = (n: string, v: string) => refs.current[`${k}${n}`]?.setAttribute('points', v)
        set('l', P([[cx - TW, ty], [cx, ty + TH], [cx, by + TH], [cx - TW, by]]))
        set('r', P([[cx + TW, ty], [cx, ty + TH], [cx, by + TH], [cx + TW, by]]))
        set('t', P([[cx, ty - TH], [cx + TW, ty], [cx, ty + TH], [cx - TW, ty]]))
        const sl = hh * 0.55
        set('s', P([[cx, by + TH], [cx + TW, by], [cx + TW + sl, by + sl * 0.3], [cx + sl, by + TH + sl * 0.3]]))
        if (today) { const g = refs.current[`${k}g`]; if (g) g.style.opacity = String(0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.4))) }
      }
      if (!reduce) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [cols])
  const c = (p: number, to = '#000') => mix('var(--ink)', to, p)
  const lines: JSX.Element[] = []
  for (let n = -14; n <= 18; n++) {
    const u = n + 0.5
    lines.push(<line key={`u${n}`} x1={(u + 16) * TW} y1={(u - 16) * TH + 30} x2={(u - 20) * TW} y2={(u + 20) * TH + 30} />)
    lines.push(<line key={`v${n}`} x1={(-16 - u) * TW} y1={(u - 16) * TH + 30} x2={(20 - u) * TW} y2={(u + 20) * TH + 30} />)
  }
  const dx = (x: number, y: number) => `${x},${y}`
  const A = [0, -TH + 30], B = [5 * TW, 4 * TH + 30], C = [0, 9 * TH + 30], D = [-5 * TW, 4 * TH + 30]
  const dn = ([x, y]: number[]) => [x, y + SL]
  return (
    <svg viewBox={mobile ? '-440 -340 880 860' : '-1200 -360 1620 840'} preserveAspectRatio={mobile ? 'xMidYMin meet' : 'xMaxYMid meet'} className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="isoFade" gradientUnits="userSpaceOnUse" cx="0" cy="90" r="1" gradientTransform={`translate(0 90) scale(${mobile ? 470 : 880} ${mobile ? 330 : 400}) translate(0 -90)`}>
          <stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="isoMask" maskUnits="userSpaceOnUse" x="-1400" y="-500" width="2000" height="1200"><rect x="-1400" y="-500" width="2000" height="1200" fill="url(#isoFade)" /></mask>
        <radialGradient id="isoGlow" gradientUnits="userSpaceOnUse" cx="0" cy="120" r="520">
          <stop offset="0" style={{ stopColor: 'var(--ink)', stopOpacity: 0.2 }} /><stop offset="1" style={{ stopColor: 'var(--ink)', stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id="gL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: c(82) }} /><stop offset="1" style={{ stopColor: c(44) }} /></linearGradient>
        <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: c(58) }} /><stop offset="1" style={{ stopColor: c(26) }} /></linearGradient>
        <linearGradient id="gT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style={{ stopColor: c(80, '#fff') }} /><stop offset="1" style={{ stopColor: c(92, '#fff') }} /></linearGradient>
        <linearGradient id="gH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style={{ stopColor: mix('var(--blue)', '#fff', 62) }} /><stop offset="1" style={{ stopColor: mix('var(--blue)', '#fff', 82) }} /></linearGradient>
        <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: mix('var(--ink)', 'var(--bg)', 22) }} /><stop offset="1" style={{ stopColor: mix('var(--ink)', 'var(--bg)', 12) }} /></linearGradient>
        <filter id="isoBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      <rect x="-700" y="-420" width="1400" height="1080" fill="url(#isoGlow)" />
      <g mask="url(#isoMask)" stroke="var(--ink)" strokeOpacity=".2" strokeWidth="1">{lines}</g>
      {/* slab the towers stand on */}
      <polygon points={`${dx(D[0], D[1])} ${dx(C[0], C[1])} ${dx(...dn(C) as [number, number])} ${dx(...dn(D) as [number, number])}`} fill={mix('var(--ink)', 'var(--bg)', 30)} />
      <polygon points={`${dx(C[0], C[1])} ${dx(B[0], B[1])} ${dx(...dn(B) as [number, number])} ${dx(...dn(C) as [number, number])}`} fill={mix('var(--ink)', 'var(--bg)', 42)} />
      <polygon points={`${dx(A[0], A[1])} ${dx(B[0], B[1])} ${dx(C[0], C[1])} ${dx(D[0], D[1])}`} fill="url(#gS)" stroke="var(--ink)" strokeOpacity=".35" strokeWidth="1.2" strokeLinejoin="round" />
      <g filter="url(#isoBlur)" fill="#000" opacity=".3">
        {cols.map(({ i, j }) => <polygon key={`${i}${j}`} ref={(e) => { refs.current[`${i}${j}s`] = e }} />)}
      </g>
      {cols.map(({ i, j }) => {
        const k = `${i}${j}`
        const cx = (i - j) * TW, by = (i + j) * TH + 30
        const today = i === 2 && j === 3
        return (
          <g key={k}>
            {today && <polygon ref={(e) => { refs.current[`${k}g`] = e }} points={`${cx},${by - TH - 6} ${cx + TW + 10},${by} ${cx},${by + TH + 6} ${cx - TW - 10},${by}`} fill="none" stroke="var(--blue)" strokeWidth="2.5" strokeLinejoin="round" />}
            <polygon ref={(e) => { refs.current[`${k}l`] = e }} fill="url(#gL)" stroke="#000" strokeOpacity=".12" strokeWidth=".8" strokeLinejoin="round" />
            <polygon ref={(e) => { refs.current[`${k}r`] = e }} fill="url(#gR)" stroke="#000" strokeOpacity=".12" strokeWidth=".8" strokeLinejoin="round" />
            <polygon ref={(e) => { refs.current[`${k}t`] = e }} fill={today ? 'url(#gH)' : 'url(#gT)'} stroke="#fff" strokeOpacity=".45" strokeWidth="1" strokeLinejoin="round" />
            {i === 4 && !mobile && <text x={cx + 14} y={by + TH + 34} fontSize="17" fontWeight="700" letterSpacing="2" fill="var(--ink)" transform={`rotate(-30 ${cx + 14} ${by + TH + 34})`}>{['LUN', 'MAR', 'MER', 'JEU', 'VEN'][4 - j]}</text>}
          </g>
        )
      })}
    </svg>
  )
}

/* 3. type as art */
export function Type({ mobile }: { mobile: boolean }) {
  const rows = mobile
    ? [['APPRENDRE', 'o'], ['ORGANISER', 'f'], ['RÉUSSIR', 'o']]
    : [['APPRENDRE', 'o'], ['ORGANISER', 'f'], ['PLANIFIER', 'o'], ['RÉVISER', 'f'], ['RÉUSSIR', 'o'], ['EXAMENS', 'o']]
  return (
    <div className="flex h-full w-full flex-col justify-center overflow-hidden" style={{ background: 'var(--panel)' }}>
      {rows.map(([w, k], i) => (
        <div key={w} className="overflow-hidden whitespace-nowrap leading-[0.92]">
          <div className={`ty-row ${i % 2 ? 'ty-rev' : ''}`} style={{ animationDuration: `${70 + i * 9}s` }}>
            {[0, 1].map((n) => (
              <span key={n} className={`font-title font-extrabold tracking-tight ${mobile ? 'text-[84px]' : 'text-[clamp(90px,10.5vw,190px)]'}`} style={k === 'f' ? { color: 'var(--ink)' } : { color: 'transparent', WebkitTextStroke: `${mobile ? 1.5 : 2}px var(--ink)` }}>
                {Array.from({ length: 4 }, () => `${w} · `).join('')}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/* 4. layered paper landscape */
export function Paper({ mobile }: { mobile: boolean }) {
  const hill = (y: number, amp: number, k: number, ph: number) => {
    let d = `M -200 900 L -200 ${y}`
    for (let x = -200; x <= 1000; x += 100) d += ` Q ${x + 50} ${y + (k % 2 ? -amp : amp) * (1 + ((x / 100 + ph) % 3) * 0.3)} ${x + 100} ${y}`.replace(/Q (\S+) (\S+)/, (_m, a, b) => `Q ${a} ${Number(b) + Math.sin((x + ph) / 90) * amp * 0.5}`)
    return d + ' L 1000 900 Z'
  }
  const layers = [
    { y: 330, amp: 70, c: mix('var(--ink)', 'var(--page)', 22), dur: 90, rev: false },
    { y: 420, amp: 80, c: mix('var(--ink)', 'var(--page)', 38), dur: 70, rev: true },
    { y: 520, amp: 70, c: mix('var(--ink)', 'var(--page)', 56), dur: 55, rev: false },
    { y: 610, amp: 60, c: mix('var(--ink)', 'black', 84), dur: 42, rev: true },
    { y: 700, amp: 44, c: mix('var(--ink)', 'black', 60), dur: 34, rev: false },
  ]
  const pine = (x: number, y: number, s: number, c: string) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
      <polygon points="0,-110 30,-60 12,-60 40,-14 14,-14 44,34 -44,34 -14,-14 -40,-14 -12,-60 -30,-60" />
      <rect x="-5" y="34" width="10" height="16" />
    </g>
  )
  return (
    <svg viewBox={mobile ? '0 120 800 600' : '0 0 800 900'} preserveAspectRatio="xMidYMax slice" className="h-full w-full" style={{ background: mix('var(--ink)', 'var(--page)', 10) }} aria-hidden>
      <defs><filter id="ps" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="-5" stdDeviation="6" floodColor="#000" floodOpacity="0.35" /></filter></defs>
      <g className="pp-sun"><circle cx={mobile ? 330 : 560} cy="210" r="92" fill={mix('var(--ink)', 'white', 40)} opacity="0.9" /><circle cx={mobile ? 330 : 560} cy="210" r="62" fill={mix('var(--ink)', 'white', 70)} opacity="0.7" /></g>
      {[[140, 120], [300, 70], [420, 160], [700, 90], [90, 240]].map(([x, y], i) => <g key={i} className="cs-tw" style={{ animationDelay: `${-i * 0.7}s` }}><polygon points={`${x},${y - 9} ${x + 3},${y - 3} ${x + 9},${y} ${x + 3},${y + 3} ${x},${y + 9} ${x - 3},${y + 3} ${x - 9},${y} ${x - 3},${y - 3}`} fill={mix('var(--fg)', 'transparent', 60)} /></g>)}
      {layers.map((l, i) => (
        <g key={i} filter="url(#ps)">
          <g className={`pp-l ${l.rev ? 'pp-rev' : ''}`} style={{ animationDuration: `${l.dur}s` }}>
            <path d={hill(l.y, l.amp, i, i * 40)} fill={l.c} />
            {i === 2 && <> {pine(180, l.y + 20, 0.9, mix('var(--ink)', 'black', 72))} {pine(250, l.y + 36, 0.7, mix('var(--ink)', 'black', 72))} {pine(640, l.y + 10, 1, mix('var(--ink)', 'black', 72))}</>}
          </g>
        </g>
      ))}
      <g filter="url(#ps)">{pine(120, 770, 1.5, mix('var(--ink)', 'black', 38))}{pine(250, 790, 1.1, mix('var(--ink)', 'black', 38))}{pine(700, 780, 1.6, mix('var(--ink)', 'black', 38))}</g>
    </svg>
  )
}
