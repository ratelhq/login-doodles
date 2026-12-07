import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import rough from 'roughjs'
import { AnimatePresence, motion } from 'framer-motion'
import { CARD_W } from './LoginBackground'

/**
 * Hand-drawn take on the Class Organizer login: a wobbly notebook page
 * (ruled lines, margin line, spiral rings), every button outlined by a
 * sketchy rough.js stroke that "re-draws" on hover, sketched icons that
 * animate on hover, a squiggle OU divider.
 *
 * Same buttons, texts and structure as the real login.
 * DEMO: nothing here signs anyone in. A small "demo" tag stays on the card
 * and every button only shows a short "demo, nothing is sent" note.
 */

const gen = rough.generator()
type Pth = { d: string }
const toP = (dr: unknown) => gen.toPaths(dr as never) as Pth[]

const INK = '#cfcdc6'
const BLUE = '#95BAE8'
const OLIVE = '#A8BC76'
const ROSE = '#F0A4CC'

function rr(x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2)
  return `M ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} L ${x + r} ${y + h} Q ${x} ${y + h} ${x} ${y + h - r} L ${x} ${y + r} Q ${x} ${y} ${x + r} ${y} Z`
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [s, setS] = useState({ w: 0, h: 0 })
  useEffect(() => {
    if (!ref.current) return
    const el = ref.current
    const ro = new ResizeObserver(() => setS({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, s] as const
}

/* ------------------------------------------------------------ notebook page outline + spiral */
function PageOutline({ w, h }: { w: number; h: number }) {
  const paths = useMemo(() => {
    if (w < 60 || h < 60) return { a: [] as Pth[], b: [] as Pth[] }
    const mk = (seed: number, inset: number, rg: number) =>
      toP(gen.path(rr(inset, inset, w - inset * 2, h - inset * 2, 34), { seed, roughness: rg, bowing: 1.4, stroke: BLUE, strokeWidth: 1.6 }))
    return { a: mk(5, 2, 1.1), b: mk(9, 6, 1.5) }
  }, [w, h])
  const rings = Math.max(0, Math.floor((w - 110) / 30))
  const startX = (w - (rings - 1) * 30) / 2
  return (
    <svg className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible min-[820px]:block" fill="none" aria-hidden>
      {paths.b.map((p, i) => (
        <path key={`b${i}`} d={p.d} stroke={BLUE} strokeOpacity={0.28} strokeWidth={1.2} />
      ))}
      {paths.a.map((p, i) => (
        <path key={`a${i}`} d={p.d} stroke={BLUE} strokeOpacity={0.75} strokeWidth={1.7} strokeLinecap="round" />
      ))}
      {/* spiral binding */}
      {Array.from({ length: rings }).map((_, i) => {
        const x = startX + i * 30
        return (
          <g key={i}>
            <ellipse cx={x} cy={9} rx={4} ry={3} fill="#1a1a1a" stroke="#4a4a48" strokeWidth={1.2} />
            <path d={`M ${x - 5} 3 C ${x - 5} -9, ${x + 5} -9, ${x + 5} 3`} stroke={INK} strokeOpacity={0.7} strokeWidth={2.2} strokeLinecap="round" />
          </g>
        )
      })}
    </svg>
  )
}

/* ------------------------------------------------------------ sketchy button */
function Sketch({
  color, onClick, children, className = '', tilt = 0.5, label, fill = '#222',
}: {
  color: string; onClick?: () => void; children: ReactNode; className?: string; tilt?: number; label?: string; fill?: string
}) {
  const [ref, { w, h }] = useSize<HTMLButtonElement>()
  const [seed, setSeed] = useState(3)
  const d = useMemo(() => {
    if (w < 20 || h < 20) return [] as Pth[]
    return toP(gen.path(rr(2, 2, w - 4, h - 4, 14), { seed, roughness: 1.3, bowing: 1.2, stroke: color, strokeWidth: 1.7 }))
  }, [w, h, seed, color])
  return (
    <button
      ref={ref}
      onClick={onClick}
      aria-label={label}
      onMouseEnter={() => setSeed((s) => s + 7)}
      className={`sk group relative text-left transition-transform duration-200 hover:-rotate-[var(--t)] active:scale-[0.985] ${className}`}
      style={{ ['--t' as string]: `${tilt}deg` }}
    >
      <span className="absolute inset-[3px] rounded-[13px]" style={{ background: fill }} />
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden>
        {d.map((p, i) => (
          <path key={i} d={p.d} stroke={color} strokeOpacity={0.85} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
      <span className="relative flex w-full items-center">{children}</span>
    </button>
  )
}

/* ------------------------------------------------------------ sketched icons (hover: redraw) */
const sk = (o: Record<string, unknown>) => ({ roughness: 1.4, bowing: 1.1, strokeWidth: 2, ...o })

const gArcs = [
  { c: '#ea6a5f', p: toP(gen.arc(20, 20, 28, 28, Math.PI * 1.25, Math.PI * 1.9, false, sk({ seed: 1, stroke: '#ea6a5f' }))) },
  { c: '#e8c14d', p: toP(gen.arc(20, 20, 28, 28, Math.PI * 0.75, Math.PI * 1.25, false, sk({ seed: 2, stroke: '#e8c14d' }))) },
  { c: '#62b86f', p: toP(gen.arc(20, 20, 28, 28, Math.PI * 0.25, Math.PI * 0.75, false, sk({ seed: 3, stroke: '#62b86f' }))) },
  { c: '#6b9be8', p: toP(gen.arc(20, 20, 28, 28, Math.PI * 1.9, Math.PI * 2.25, false, sk({ seed: 4, stroke: '#6b9be8' }))) },
  { c: '#6b9be8', p: toP(gen.line(21, 20, 34, 20, sk({ seed: 5, stroke: '#6b9be8', strokeWidth: 2.6 }))) },
]
const P_ = Math.PI
const printArcs = [
  toP(gen.arc(20, 22, 6, 6, 0, P_ * 2, false, sk({ seed: 11, stroke: BLUE, roughness: 1.1 }))),
  toP(gen.arc(20, 22, 14, 15, P_ * 1.05, P_ * 2.25, false, sk({ seed: 12, stroke: BLUE }))),
  toP(gen.arc(20, 22, 22, 23, P_ * 0.2, P_ * 1.95, false, sk({ seed: 13, stroke: BLUE }))),
  toP(gen.arc(20, 22, 30, 31, P_ * 0.9, P_ * 2.2, false, sk({ seed: 14, stroke: BLUE }))),
  toP(gen.line(20, 28, 20, 36, sk({ seed: 15, stroke: BLUE }))),
]
const faceCircle = toP(gen.circle(20, 20, 30, sk({ seed: 21, stroke: OLIVE })))
const infoCircle = toP(gen.circle(20, 20, 30, sk({ seed: 31, stroke: BLUE })))
const shield = toP(gen.path('M20 5 L 33 10 C 33 24, 28 31, 20 35 C 12 31, 7 24, 7 10 Z', sk({ seed: 41, stroke: '#d3c262', roughness: 1.2 })))

function Strokes({ ps, color, w = 2 }: { ps: Pth[][] | Pth[]; color: string; w?: number }) {
  const flat = (ps as (Pth | Pth[])[]).flat() as Pth[]
  return (
    <>
      {flat.map((p, i) => (
        <path key={i} d={p.d} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
    </>
  )
}

const Ico = ({ children, cls = '' }: { children: ReactNode; cls?: string }) => (
  <svg viewBox="0 0 40 40" className={`ico h-[34px] w-[34px] shrink-0 overflow-visible ${cls}`} fill="none" aria-hidden>
    {children}
  </svg>
)

function GoogleIco() {
  return (
    <Ico>
      <g className="ico-draw">
        {gArcs.map((a, i) => (
          <Strokes key={i} ps={a.p} color={a.c} w={a.c === '#6b9be8' && i === 4 ? 2.6 : 3} />
        ))}
      </g>
    </Ico>
  )
}
function PrintIco() {
  return (
    <Ico>
      <g className="ico-draw ico-swirl">
        <Strokes ps={printArcs} color={BLUE} w={1.9} />
      </g>
    </Ico>
  )
}
function GuestIco() {
  return (
    <Ico cls="ico-shy">
      <g>
        <Strokes ps={faceCircle} color={OLIVE} />
        <g className="ico-eyes">
          <circle cx="14" cy="18" r="2.2" fill={OLIVE} />
          <circle cx="26" cy="18" r="2.2" fill={OLIVE} />
        </g>
        <path d="M15 26 Q 20 29 25 26" stroke={OLIVE} strokeWidth={2} strokeLinecap="round" fill="none" />
        <path d="M8 23 l3 0 M29 23 l3 0" stroke={ROSE} strokeOpacity={0.8} strokeWidth={2} strokeLinecap="round" />
      </g>
    </Ico>
  )
}
function InfoIco() {
  return (
    <Ico cls="ico-info">
      <g className="ico-draw">
        <Strokes ps={infoCircle} color={BLUE} />
        <circle cx="20" cy="12.5" r="1.9" fill={BLUE} />
        <path d="M20 18 L 20 29" stroke={BLUE} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    </Ico>
  )
}
function ArrowIco() {
  return (
    <svg viewBox="0 0 24 24" className="arrow ml-1 h-[20px] w-[20px] shrink-0" fill="none" aria-hidden>
      <path d="M3 13 C 8 11.5, 13 12.5, 20 12 M14.5 6 C 17 8.5, 19 10.5, 20.5 12 C 19 14, 17 16, 14 18.5" stroke={INK} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Logo() {
  const layer = (cy: number, top: string, left: string, right: string) => (
    <g>
      <polygon points={`4,${cy} 32,${cy + 10} 32,${cy + 16} 4,${cy + 6}`} fill={left} />
      <polygon points={`32,${cy + 10} 60,${cy} 60,${cy + 6} 32,${cy + 16}`} fill={right} />
      <polygon points={`32,${cy - 10} 60,${cy} 32,${cy + 10} 4,${cy}`} fill={top} />
    </g>
  )
  return (
    <svg viewBox="0 0 64 60" className="logo mx-auto h-[56px] w-[60px]" aria-hidden>
      {layer(44, ROSE, '#c9709f', '#a85582')}
      {layer(32, OLIVE, '#7e9250', '#617339')}
      {layer(20, BLUE, '#6a92c4', '#4f77a8')}
    </svg>
  )
}

const waveUrl = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='8' viewBox='0 0 24 8'><path d='M0 4 Q 6 -1 12 4 T 24 4' fill='none' stroke='#666' stroke-width='1.6' stroke-linecap='round'/></svg>`,
)}")`

const titleLine = toP(gen.path('M4 8 C 40 2, 70 12, 110 6 S 170 4, 196 8', { seed: 61, roughness: 1.6, stroke: BLUE, strokeWidth: 2.2 }))

export default function LoginCard() {
  const [note, setNote] = useState(false)
  const [open, setOpen] = useState(false)
  const [ref, size] = useSize<HTMLDivElement>()
  const timer = useRef<number>()

  const demo = () => {
    setNote(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNote(false), 2600)
  }

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto hide-scroll">
      <div className="flex min-h-full items-center justify-center px-5 py-8 min-[820px]:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14, rotate: -1.2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
          style={{ width: `min(${CARD_W}px, 100%)` }}
          className="relative"
        >
          <div
            ref={ref}
            data-form
            className="page relative px-1 py-2 min-[820px]:rounded-[34px] min-[820px]:bg-[#1f1f1f] min-[820px]:px-8 min-[820px]:pb-7 min-[820px]:pt-10"
          >
            <PageOutline w={size.w} h={size.h} />
            {/* margin line like a school notebook */}
            <span className="pointer-events-none absolute bottom-6 left-[22px] top-8 hidden w-px bg-[#F0A4CC]/20 min-[820px]:block" />
            <span
              className="font-hand pointer-events-none absolute right-5 top-7 hidden rotate-[4deg] rounded-[10px_4px_10px_4px] border border-[#F0A4CC]/50 px-2 text-[15px] leading-5 text-[#F0A4CC]/80 min-[820px]:block"
              title="demo, nothing is sent"
            >
              demo
            </span>

            <div className="relative text-center">
              <Logo />
              <h1 className="font-title mt-3 whitespace-nowrap text-[25px] font-bold leading-tight tracking-tight text-white">Class Organizer</h1>
              <svg viewBox="0 0 200 14" className="mx-auto -mt-0.5 h-[10px] w-[150px]" fill="none" aria-hidden>
                {titleLine.map((p, i) => (
                  <path key={i} d={p.d} stroke={BLUE} strokeOpacity={0.8} strokeWidth={2.2} strokeLinecap="round" />
                ))}
              </svg>
              <p className="font-hand mt-2 text-[20px] leading-none text-[#b5b3ab]">Plateforme d&apos;études &amp; organisation de cours</p>
              <p className="font-hand mx-auto mt-4 max-w-[350px] text-[19px] leading-[1.15] text-[#8d8b84]">
                Inscrivez-vous ou connectez-vous avec Google : Si vous n&apos;avez pas de compte, un sera créé automatiquement.
              </p>
            </div>

            <div className="relative mt-5 space-y-3.5">
              <Sketch color={INK} tilt={0.6} onClick={demo} className="block w-full px-4 py-[13px]">
                <GoogleIco />
                <span className="ml-3 flex-1 text-[14.5px] font-bold text-white">Continuer avec Google</span>
                <ArrowIco />
              </Sketch>

              <div className="flex items-center gap-3 py-0.5">
                <span className="h-2 flex-1" style={{ backgroundImage: waveUrl, backgroundRepeat: 'repeat-x', backgroundPosition: 'center' }} />
                <span className="font-hand text-[19px] leading-none text-[#b5b3ab]">
                  <span className="text-[#e6c45a]">✦</span> OU <span className="text-[#6a92c4]">✦</span>
                </span>
                <span className="h-2 flex-1" style={{ backgroundImage: waveUrl, backgroundRepeat: 'repeat-x', backgroundPosition: 'center' }} />
              </div>

              <div className="flex gap-2.5">
                <Sketch color={BLUE} tilt={0.5} onClick={demo} className="block min-w-0 flex-1 px-2.5 py-[10px]">
                  <PrintIco />
                  <span className="ml-2.5 min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-bold text-white">Connexion par Empreinte</span>
                    <span className="font-hand block truncate text-[16px] leading-[1.05] text-[#8d8b84]">Capteur biométrique / Windows Hello</span>
                  </span>
                  <ArrowIco />
                </Sketch>
                <Sketch color={BLUE} tilt={-1.5} onClick={demo} label="Informations" className="block w-[48px] shrink-0">
                  <span className="mx-auto flex h-[62px] items-center">
                    <InfoIco />
                  </span>
                </Sketch>
              </div>

              <Sketch color={OLIVE} tilt={-0.5} onClick={demo} className="block w-full px-3 py-[10px]">
                <GuestIco />
                <span className="ml-3 min-w-0 flex-1">
                  <span className="block text-[14px] font-bold text-white">Naviguer en invité</span>
                  <span className="font-hand block text-[16px] leading-[1.05] text-[#8d8b84]">Accès direct sans compte</span>
                </span>
                <ArrowIco />
              </Sketch>

              <div>
                <Sketch color="#d3c262" tilt={0.3} onClick={() => setOpen((o) => !o)} className="block w-full px-3 py-[10px]" fill="#202020">
                  <svg viewBox="0 0 40 40" className="ico h-[22px] w-[22px] shrink-0 overflow-visible" fill="none" aria-hidden>
                    <g className="ico-draw">
                      <Strokes ps={shield} color="#d3c262" w={2.4} />
                      <path d="M13 20 L 18 25 L 27 14" stroke="#d3c262" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  </svg>
                  <span className="font-hand ml-2.5 flex-1 text-[19px] leading-none text-[#c4c2ba]">Confidentialité garantie :</span>
                  <svg viewBox="0 0 24 24" className={`h-[18px] w-[18px] shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} fill="none" aria-hidden>
                    <path d="M5 9 C 8 11, 10 13.5, 12 15.5 C 14 13.5, 16 11, 19 8.5" stroke={INK} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Sketch>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="font-hand overflow-hidden px-3 text-[18px] leading-[1.15] text-[#8d8b84]"
                    >
                      <span className="block pt-2">Aucune donnée n&apos;est partagée. (Démo : rien n&apos;est envoyé.)</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="h-5 text-center">
                <AnimatePresence>
                  {note && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="font-hand text-[19px] leading-5 text-[#A8BC76]">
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
  )
}
