import { useEffect, useRef, useState } from 'react'
import rough from 'roughjs'
import { Aurora, Iso, Paper, Type } from './Variants'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ChevronDown, Fingerprint, Info, Moon, ShieldCheck, Sun, UserCheck } from 'lucide-react'
import { CARD_W } from './LoginBackground'

/**
 * Recreation of the real Class Organizer login (dark card, Google button,
 * fingerprint, guest mode, privacy line) used as a test form for the doodle
 * background.
 *
 * DEMO: nothing here signs anyone in. A small "demo" tag stays on the card,
 * and every button only shows a short "demo, nothing is sent" note.
 */

const gen = rough.generator()

function rr(w: number, h: number, r: number, i: number) {
  const x0 = i, y0 = i, x1 = w - i, y1 = h - i
  r = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2)
  return `M ${x0 + r} ${y0} L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${y1 - r} Q ${x1} ${y1} ${x1 - r} ${y1} L ${x0 + r} ${y1} Q ${x0} ${y1} ${x0} ${y1 - r} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0} Z`
}

/** Hand-drawn border for a button or card. Measures its parent; redraws a new pencil line on hover. */
function Sketch({ color, seed, r = 14, rough: rg = 0.45, width = 1.3, opacity = 0.85, second = true, gradient, paper = false, className = '' }: {
  color: string; seed: number; r?: number; rough?: number; width?: number; opacity?: number; second?: boolean
  gradient?: string[]; paper?: boolean; className?: string
}) {
  const ref = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [n, setN] = useState(0)
  useEffect(() => {
    const el = ref.current?.parentElement
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    const enter = () => setN((v) => v + 1)
    el.addEventListener('mouseenter', enter)
    return () => { ro.disconnect(); el.removeEventListener('mouseenter', enter) }
  }, [])
  const { w, h } = size
  const mk = (sd: number, inset: number, rv: number) =>
    gen.toPaths(gen.path(rr(w, h, r, inset), { seed: sd, roughness: rv, bowing: 1.1, stroke: '#000', strokeWidth: width }) as never) as { d: string }[]
  const a = w > 20 ? mk(seed + n * 7, 1.5, rg) : []
  const b = w > 20 && second ? mk(seed + 31 + n * 7, 3, rg * 1.3) : []
  const gid = `g${seed}`
  const fillP = paper && w > 20 ? gen.toPaths(gen.path(rr(w, h, r, 1.5), { seed, roughness: rg, bowing: 1.1, fill: '#000', fillStyle: 'solid', stroke: 'none' }) as never) as { d: string }[] : []
  const hatch = paper && w > 20 ? gen.toPaths(gen.path(rr(w, h, r, 9), { seed: seed + 3, roughness: 0.6, fill: '#000', fillStyle: 'hachure', hachureGap: 11, hachureAngle: -38, fillWeight: 0.7, stroke: 'none' }) as never) as { d: string }[] : []
  const corner = paper && w > 20 ? gen.toPaths(gen.path(`M ${w - 120} ${h - 10} L ${w - 10} ${h - 10} L ${w - 10} ${h - 120} Z`, { seed: seed + 5, roughness: 0.5, fill: '#000', fillStyle: 'hachure', hachureGap: 6, hachureAngle: -38, fillWeight: 0.8, stroke: 'none' }) as never) as { d: string }[] : []
  const stroke = gradient ? `url(#${gid})` : color
  return (
    <svg ref={ref} className={`sk-b pointer-events-none absolute inset-0 h-full w-full overflow-visible ${className}`} style={{ ['--skc' as string]: color }} fill="none" aria-hidden>
      <defs><clipPath id={`c${seed}`}><path d={w > 20 ? rr(w, h, r, 4) : ''} /></clipPath></defs>
      {fillP.map((q, i) => <path key={`f${i}`} d={q.d} style={{ fill: 'var(--card)' }} />)}
      {hatch.map((q, i) => <path key={`h${i}`} d={q.d} style={{ stroke: 'var(--blue)' }} strokeOpacity={0.06} strokeWidth={0.8} />)}
      <g clipPath={`url(#c${seed})`}>{corner.map((q, i) => <path key={`k${i}`} d={q.d} style={{ stroke: 'var(--blue)' }} strokeOpacity={0.22} strokeWidth={0.9} strokeLinecap="round" />)}</g>
      {gradient && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2={w} y2={h} gradientUnits="userSpaceOnUse">
            {gradient.map((c, i) => <stop key={i} offset={i / (gradient.length - 1)} style={{ stopColor: c }} />)}
          </linearGradient>
        </defs>
      )}
      {b.map((q, i) => <path key={`b${i}`} d={q.d} style={{ stroke: gradient ? stroke : 'var(--skc)' }} strokeOpacity={0.22} strokeWidth={width * 0.8} strokeLinecap="round" />)}
      {a.map((q, i) => <path key={`a${i}`} d={q.d} style={{ stroke: gradient ? stroke : 'var(--skc)' }} strokeOpacity={opacity} strokeWidth={width} strokeLinecap="round" />)}
    </svg>
  )
}

function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('theme') === 'light' ? 'light' : 'dark'))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.classList.toggle('light', theme === 'light')
    localStorage.setItem('theme', theme)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'light' ? '#ffffff' : '#1a1a1a')
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))] as const
}

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="h-[22px] w-[22px]" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.9 2.3-8.5 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  )
}

function _Logo() {
  const layer = (cy: number, top: string, left: string, right: string) => (
    <g>
      <polygon points={`4,${cy} 32,${cy + 10} 32,${cy + 16} 4,${cy + 6}`} fill={left} />
      <polygon points={`32,${cy + 10} 60,${cy} 60,${cy + 6} 32,${cy + 16}`} fill={right} />
      <polygon points={`32,${cy - 10} 60,${cy} 32,${cy + 10} 4,${cy}`} fill={top} />
    </g>
  )
  return (
    <svg viewBox="0 0 64 60" className="h-[30px] w-[32px] shrink-0" aria-hidden>
      {layer(44, '#F0A4CC', '#c9709f', '#a85582')}
      {layer(32, '#A8BC76', '#7e9250', '#617339')}
      {layer(20, '#95BAE8', '#6a92c4', '#4f77a8')}
    </svg>
  )
}

function useScale() {
  const calc = () => (innerWidth >= 820 ? Math.min(1.12, Math.max(0.88, Math.min(innerWidth / 1440, innerHeight / 900))) : 1)
  const [s, set] = useState(calc)
  useEffect(() => { const f = () => set(calc()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return s
}

export default function LoginCard() {
  const scale = useScale()
  const [theme, toggle] = useTheme()
  const [note, setNote] = useState(false)
  const [open, setOpen] = useState(false)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<number>()

  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(() => setSize({ w: ref.current!.offsetWidth, h: ref.current!.offsetHeight }))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])

  const demo = () => {
    setNote(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNote(false), 2600)
  }

  const tile = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl'

  const [mobile, setMobile] = useState(() => innerWidth < 820)
  useEffect(() => { const f = () => setMobile(innerWidth < 820); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  const switchBtn = (
    <button
      role="switch"
      aria-checked={theme === 'dark'}
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
      title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
      className="co-switch"
    >
      <span className="co-knob">{theme === 'dark' ? <Moon size={12} /> : <Sun size={12} />}</span>
    </button>
  )
  const v = Number(new URLSearchParams(location.search).get('v')) || 2
  useEffect(() => { document.documentElement.dataset.v = String(v) }, [v])
  const full = false
  const flip = v === 3
  const art = v === 1 ? <Aurora /> : v === 2 ? <Iso mobile={mobile} /> : v === 3 ? <Type mobile={mobile} /> : <Paper mobile={mobile} />

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto hide-scroll bg-[var(--page)]">
      <div className={`art-pane pointer-events-none fixed z-0 bg-[var(--panel)] ${full ? 'inset-0' : flip ? 'inset-x-0 top-0 h-[44svh] min-[820px]:inset-y-0 min-[820px]:left-0 min-[820px]:right-1/2 min-[820px]:h-auto' : 'inset-x-0 top-0 h-[44svh] min-[820px]:inset-y-0 min-[820px]:left-1/2 min-[820px]:right-0 min-[820px]:h-auto'}`}>
        {art}
      </div>
      <header className={`fixed top-0 z-20 flex items-center justify-between px-4 pt-4 min-[820px]:px-[3vw] min-[820px]:pt-6 ${full || flip ? 'inset-x-0' : 'inset-x-0 min-[820px]:right-1/2'}`}>
        <a href="./" onClick={(e) => { e.preventDefault(); if (history.length > 1) history.back(); else demo() }} aria-label="Retour"  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--fg)] transition-colors hover:border-[var(--blue)]">
          <ArrowLeft size={18} />
        </a>
        <span className="flex items-center gap-3">
          <span className="font-hand rotate-[3deg] rounded-[10px_4px_10px_4px] border border-[var(--blue)] bg-[var(--bg)] px-2 text-[15px] leading-5 text-[var(--blue)] opacity-80" title="demo, nothing is sent">demo</span>
          {switchBtn}
        </span>
      </header>
      <div className={`relative z-10 flex min-h-full ${full ? 'items-center justify-center px-4 py-24' : 'items-start min-[820px]:items-center'}`}>
        <div className={full ? 'flex w-full justify-center' : `mt-[36svh] w-full rounded-t-[28px] bg-[var(--page)] px-5 pb-8 pt-7 min-[820px]:mt-0 min-[820px]:flex min-[820px]:w-1/2 ${flip ? 'min-[820px]:ml-[50%]' : ''} min-[820px]:justify-center min-[820px]:rounded-none min-[820px]:px-[4vw] min-[820px]:pb-0 min-[820px]:pt-0`}>
        <div className="flex w-full justify-center" style={{ zoom: scale }}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
          style={{ width: `min(${full ? 420 : CARD_W}px, 100%)` }}
          className="relative"
        >
          <div ref={ref} data-form className={`relative ${full ? 'rounded-[24px] border border-[var(--line)] bg-[color-mix(in_srgb,var(--card)_72%,transparent)] px-6 pb-6 pt-7 backdrop-blur-xl' : 'py-2'}`}>
            <div className="relative text-left">
              <h1 className="font-title text-[30px] font-bold leading-tight tracking-tight text-[var(--fg)] min-[820px]:text-[34px]">Bienvenue</h1>
              <p className="mt-2 max-w-[360px] text-[14px] font-medium leading-snug text-[var(--muted)]">
                <span className="min-[820px]:hidden">Connectez-vous avec Google en un clic.</span>
                <span className="hidden min-[820px]:inline">Connectez-vous ou créez un compte avec Google. Un compte est créé automatiquement si besoin.</span>
              </p>
            </div>

            <div className="relative mt-5 space-y-3 min-[820px]:mt-7">
              <button
                onClick={demo}
                className="group relative w-full rounded-[14px] bg-[var(--surf)] text-left transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
              >
                <Sketch seed={11} r={14} rough={0.5} width={1.3} opacity={0.6} color="var(--soft)" />
                <span className="relative flex items-center gap-3 px-4 py-[14px]">
                  <GoogleG />
                  <span className="flex-1 text-[14.5px] font-bold text-[var(--fg)]">Continuer avec Google</span>
                  <ArrowRight size={16} className="text-[var(--soft)] transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>

              <div className="flex gap-2.5">
                <button onClick={demo} className="group relative flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] bg-[var(--surf)] px-2.5 py-[11px] text-left transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]">
                  <Sketch seed={23} r={14} opacity={0.6} color="var(--soft)" />
                  <span className={`${tile} relative bg-[var(--tileb)] text-[var(--blue)]`}><Fingerprint size={20} className="i-finger" /></span>
                  <span className="relative min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-bold text-[var(--fg)]">Connexion par Empreinte</span>
                    <span className="block truncate text-[12px] font-medium text-[var(--muted)]">Capteur biométrique / Windows Hello</span>
                  </span>
                  <ArrowRight size={16} className="relative shrink-0 text-[var(--soft)] transition-transform group-hover:translate-x-0.5" />
                </button>
                <button onClick={demo} aria-label="Informations" className="i-btn relative flex h-[62px] w-[46px] shrink-0 items-center justify-center rounded-[14px] bg-[var(--surf)] text-[var(--blue)]">
                  <Sketch seed={37} r={14} color="var(--soft)" opacity={0.5} second={false} />
                  <Info size={18} className="i-info relative" />
                </button>
              </div>

              <button onClick={demo} className="group relative flex w-full items-center gap-3 rounded-[14px] bg-[var(--surf)] px-3 py-[11px] text-left transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]">
                <Sketch seed={41} r={14} opacity={0.6} color="var(--soft)" />
                <span className={`${tile} relative bg-[var(--tileb)] text-[var(--blue)]`}><UserCheck size={20} className="i-guest" /></span>
                <span className="relative min-w-0 flex-1">
                  <span className="block text-[14px] font-bold text-[var(--fg)]">Naviguer en invité</span>
                  <span className="block text-[12px] font-medium text-[var(--muted)]">Accès direct sans compte</span>
                </span>
                <ArrowRight size={16} className="relative shrink-0 text-[var(--soft)] transition-transform group-hover:translate-x-0.5" />
              </button>

              <div className="sh-box relative rounded-[12px] bg-[var(--surf)]">
                <Sketch seed={53} r={12} color="var(--soft)" opacity={0.5} second={false} width={1.1} />
                <button onClick={() => setOpen((o) => !o)} className="relative flex w-full items-center gap-2.5 px-3 py-[11px] text-left" aria-expanded={open}>
                  <ShieldCheck size={15} className="i-shield text-[var(--soft)]" />
                  <span className="flex-1 text-[12.5px] font-semibold text-[var(--soft2)]">Confidentialité garantie :</span>
                  <ChevronDown size={15} className={`text-[var(--muted)] transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="relative overflow-hidden px-3 text-[12px] font-medium leading-snug text-[var(--muted)]"
                    >
                      <span className="block pb-3">Aucune donnée n&apos;est partagée. (Démo : rien n&apos;est envoyé.)</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="h-5 text-center">
                <AnimatePresence>
                  {note && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="font-hand text-[19px] leading-5 text-[var(--blue)]"
                    >
                      démo : rien ne s&apos;est passé
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
        </div>
        </div>
      </div>
    </div>
  )
}
