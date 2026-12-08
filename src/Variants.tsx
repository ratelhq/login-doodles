import { useMemo } from 'react'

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

/* 2. isometric towers that rise and fall */
export function Iso({ mobile }: { mobile: boolean }) {
  const TW = 58, TH = 33
  const cols = useMemo(() => {
    const out: { i: number; j: number; h: number; d: number }[] = []
    const H = [[40, 90, 150, 70, 30], [80, 30, 110, 190, 90], [150, 120, 50, 100, 60], [60, 170, 90, 40, 120], [30, 70, 140, 80, 50]]
    for (let s = 0; s <= 8; s++) for (let i = 0; i < 5; i++) { const j = s - i; if (j >= 0 && j < 5) out.push({ i, j, h: H[i][j], d: (i * 5 + j) * 0.37 }) }
    return out
  }, [])
  const face = (pts: number[][], fill: string) => <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke="var(--panel)" strokeWidth="1.5" strokeLinejoin="round" />
  return (
    <svg viewBox={mobile ? '-330 -330 660 880' : '-380 -300 760 660'} preserveAspectRatio="xMidYMid meet" className="h-full w-full" aria-hidden>
      <ellipse cx="0" cy="130" rx="330" ry="120" fill={mix('var(--ink)', 'transparent', 10)} />
      {cols.map(({ i, j, h, d }) => {
        const cx = (i - j) * TW, cy = (i + j) * TH - 30
        const hi = i === 2 && j === 3
        return (
          <g key={`${i}${j}`} className="iso-col" style={{ animationDelay: `${-d}s`, ['--amp' as string]: `${8 + (h % 5) * 3}px` }}>
            {face([[cx - TW, cy - h], [cx, cy - h + TH], [cx, cy + TH + 60], [cx - TW, cy + 60]], mix('var(--ink)', 'black', 62))}
            {face([[cx + TW, cy - h], [cx, cy - h + TH], [cx, cy + TH + 60], [cx + TW, cy + 60]], mix('var(--ink)', 'black', 42))}
            {face([[cx, cy - h - TH], [cx + TW, cy - h], [cx, cy - h + TH], [cx - TW, cy - h]], hi ? mix('var(--blue)', 'white', 80) : mix('var(--ink)', 'white', 82))}
            {i === 4 && !mobile && <text x={cx + 14} y={cy + TH + 92} fontSize="17" fontWeight="700" letterSpacing="2" fill="var(--ink)" transform={`rotate(-30 ${cx + 14} ${cy + TH + 92})`}>{['LUN', 'MAR', 'MER', 'JEU', 'VEN'][4 - j]}</text>}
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
