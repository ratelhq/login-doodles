import { useEffect, useRef, useState } from 'react'
import rough from 'roughjs'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronDown, Fingerprint, Info, ShieldCheck, UserCheck } from 'lucide-react'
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

function Outline({ w, h }: { w: number; h: number }) {
  if (w < 40 || h < 40) return null
  const mk = (seed: number, inset: number, rough_: number) => {
    const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset, r = 34
    const d = `M ${x0 + r} ${y0} L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${y1 - r} Q ${x1} ${y1} ${x1 - r} ${y1} L ${x0 + r} ${y1} Q ${x0} ${y1} ${x0} ${y1 - r} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0} Z`
    return gen.toPaths(gen.path(d, { seed, roughness: rough_, bowing: 1.4, stroke: '#95BAE8', strokeWidth: 1.6 }) as never) as { d: string }[]
  }
  const a = mk(5, 2, 1.1)
  const b = mk(9, 6, 1.5)
  return (
    <svg className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible min-[820px]:block" fill="none" aria-hidden>
      {b.map((p, i) => (
        <path key={`b${i}`} d={p.d} stroke="#95BAE8" strokeOpacity={0.28} strokeWidth={1.2} />
      ))}
      {a.map((p, i) => (
        <path key={`a${i}`} d={p.d} stroke="#95BAE8" strokeOpacity={0.75} strokeWidth={1.7} strokeLinecap="round" />
      ))}
    </svg>
  )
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

function Logo() {
  const layer = (cy: number, top: string, left: string, right: string) => (
    <g>
      <polygon points={`4,${cy} 32,${cy + 10} 32,${cy + 16} 4,${cy + 6}`} fill={left} />
      <polygon points={`32,${cy + 10} 60,${cy} 60,${cy + 6} 32,${cy + 16}`} fill={right} />
      <polygon points={`32,${cy - 10} 60,${cy} 32,${cy + 10} 4,${cy}`} fill={top} />
    </g>
  )
  return (
    <svg viewBox="0 0 64 60" className="mx-auto h-[56px] w-[60px]" aria-hidden>
      {layer(44, '#F0A4CC', '#c9709f', '#a85582')}
      {layer(32, '#A8BC76', '#7e9250', '#617339')}
      {layer(20, '#95BAE8', '#6a92c4', '#4f77a8')}
    </svg>
  )
}

export default function LoginCard() {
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

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto hide-scroll">
      <div className="flex min-h-full items-center justify-center px-5 py-8 min-[820px]:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
          style={{ width: `min(${CARD_W}px, 100%)` }}
          className="relative"
        >
          <div ref={ref} data-form className="relative px-1 py-2 min-[820px]:rounded-[34px] min-[820px]:bg-[#1f1f1f] min-[820px]:px-8 min-[820px]:pb-7 min-[820px]:pt-9">
            <Outline w={size.w} h={size.h} />
            <span
              className="font-hand pointer-events-none absolute right-5 top-4 hidden rotate-[4deg] rounded-[10px_4px_10px_4px] border border-[#F0A4CC]/50 px-2 text-[15px] leading-5 text-[#F0A4CC]/80 min-[820px]:block"
              title="demo, nothing is sent"
            >
              demo
            </span>

            <div className="relative text-center">
              <Logo />
              <h1 className="font-title mt-3 whitespace-nowrap text-[25px] font-bold leading-tight tracking-tight text-white">Class Organizer</h1>
              <p className="mt-4 text-[13px] font-medium text-[#9a9a98]">Plateforme d&apos;études &amp; organisation de cours</p>
              <p className="mx-auto mt-6 max-w-[340px] text-[13.5px] font-medium leading-snug text-[#8a8a88]">
                Inscrivez-vous ou connectez-vous avec Google : Si vous n&apos;avez pas de compte, un sera créé automatiquement.
              </p>
            </div>

            <div className="relative mt-6 space-y-3">
              <button
                onClick={demo}
                className="group w-full rounded-[14px] p-px text-left transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
                style={{ background: 'linear-gradient(115deg,#f0a04c 0%,#7f7f86 35%,#4A82CC 65%,#7fbf80 100%)' }}
              >
                <span className="flex items-center gap-3 rounded-[13px] bg-[#222] px-4 py-[14px]">
                  <GoogleG />
                  <span className="flex-1 text-[14.5px] font-bold text-white">Continuer avec Google</span>
                  <ArrowRight size={16} className="text-[#cfcfcc] transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>

              <div className="flex items-center gap-3 py-1">
                <span className="h-px flex-1 bg-white/10" />
                <span className="rounded-full border border-white/10 bg-[#222] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#cfcfcc]">
                  <span className="text-[#e6c45a]">✦</span> OU <span className="text-[#6a92c4]">✦</span>
                </span>
                <span className="h-px flex-1 bg-white/10" />
              </div>

              <div className="flex gap-2.5">
                <button
                  onClick={demo}
                  className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border border-[#95BAE8]/30 bg-[#222] px-2.5 py-[11px] text-left transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
                >
                  <span className={`${tile} bg-[#2a3345] text-[#95BAE8]`}>
                    <Fingerprint size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-bold text-white">Connexion par Empreinte</span>
                    <span className="block truncate text-[12px] font-medium text-[#8a8a88]">Capteur biométrique / Windows Hello</span>
                  </span>
                  <ArrowRight size={16} className="shrink-0 text-[#cfcfcc] transition-transform group-hover:translate-x-0.5" />
                </button>
                <button
                  onClick={demo}
                  aria-label="Informations"
                  className="flex h-[62px] w-[46px] shrink-0 items-center justify-center rounded-[14px] border border-white/10 bg-[#222] text-[#95BAE8] transition-colors hover:border-[#95BAE8]/40"
                >
                  <Info size={18} />
                </button>
              </div>

              <button
                onClick={demo}
                className="group flex w-full items-center gap-3 rounded-[14px] border border-[#A8BC76]/35 bg-[#222] px-3 py-[11px] text-left transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
              >
                <span className={`${tile} bg-[#2d3320] text-[#A8BC76]`}>
                  <UserCheck size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-bold text-white">Naviguer en invité</span>
                  <span className="block text-[12px] font-medium text-[#8a8a88]">Accès direct sans compte</span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-[#cfcfcc] transition-transform group-hover:translate-x-0.5" />
              </button>

              <div className="rounded-[12px] border border-white/10 bg-[#222]">
                <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2.5 px-3 py-[11px] text-left" aria-expanded={open}>
                  <ShieldCheck size={15} className="text-[#d3c262]" />
                  <span className="flex-1 text-[12.5px] font-semibold text-[#b5b5b2]">Confidentialité garantie :</span>
                  <ChevronDown size={15} className={`text-[#8a8a88] transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden px-3 text-[12px] font-medium leading-snug text-[#8a8a88]"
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
                      className="font-hand text-[19px] leading-5 text-[#A8BC76]"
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
  )
}
