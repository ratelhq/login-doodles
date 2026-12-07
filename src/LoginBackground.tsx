import { useEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  type MotionValue,
  type MotionStyle,
  type PanInfo,
} from 'framer-motion'
import {
  Pencil, PaperPlane, Book, Coffee, APlus, Clock,
  GradCap, Star, Heart, Bubble, Rocket,
  Bulb, Bell, Diploma, Palette, Trophy,
} from './shapes'

/**
 * Class Organizer - login page background, doodle edition.
 * A full-viewport sheet of warm paper with hand-drawn rough.js doodles
 * floating on it. Each doodle has its own motion signature, three depth
 * layers get spring mouse parallax, and every doodle can be grabbed and
 * tossed. Transform and opacity only. Light paper default, dark follows
 * the OS. The login card mounts above this component (z-10+).
 */

type AxisMotion = { v: number[]; dur: number; times?: number[]; ease?: 'easeInOut' | 'linear' | 'easeOut' }

type Motion = {
  x: AxisMotion
  y: AxisMotion
  rotate?: AxisMotion
  scale?: AxisMotion
  delay: number
}

type MarkSpec = {
  id: string
  Shape: (p: { className?: string }) => JSX.Element
  left: number
  top: number
  size: number
  depth: 0 | 1 | 2
  tone: 'ink' | 'blue' | 'olive' | 'rose'
  opacity: number
  motion: Motion
}

// Each doodle drifts on independent per-axis periods so the combined path
// never visibly repeats: the page feels alive, not on a loop.
const MARKS: MarkSpec[] = [
  // the pencil leads: near layer, team blue, wanders like it is sketching
  { id: 'pencil', Shape: Pencil, left: 8, top: 15, size: 150, depth: 2, tone: 'blue', opacity: 0.95,
    motion: { x: { v: [0, 12, 5, 16, 0, -13, -6, -16, 0], dur: 13 }, y: { v: [0, -20, -8, -26, 4, 10, 16, -6, 0], dur: 17 }, rotate: { v: [0, 5, 2, 7, 0, -6, -2, -7, 0], dur: 11 }, delay: 0 } },
  // the paper plane rides a long curved glide and tumbles gently
  { id: 'plane', Shape: PaperPlane, left: 72, top: 9, size: 140, depth: 2, tone: 'ink', opacity: 0.85,
    motion: { x: { v: [0, 44, 10, -30, 0], dur: 26 }, y: { v: [0, -18, 14, 6, 0], dur: 19 }, rotate: { v: [0, -10, 4, 14, 0], dur: 23 }, delay: 0.8 } },
  // the nerdy book breathes, mid layer
  { id: 'book', Shape: Book, left: 82, top: 55, size: 130, depth: 1, tone: 'olive', opacity: 0.8,
    motion: { x: { v: [0, 12, 0, -12, 0], dur: 17 }, y: { v: [0, -13, 0, 10, 0], dur: 13 }, rotate: { v: [0, 1.5, 0, -1.5, 0], dur: 19 }, scale: { v: [1, 1.05, 1, 0.98, 1], dur: 6.5 }, delay: 1.6 } },
  // the rocket bobs like it is deciding whether to launch
  { id: 'rocket', Shape: Rocket, left: 26, top: 30, size: 120, depth: 1, tone: 'blue', opacity: 0.8,
    motion: { x: { v: [0, 6, 0, -6, 0], dur: 21 }, y: { v: [0, -16, 0, 12, 0], dur: 7 }, rotate: { v: [0, 3, 0, -3, 0], dur: 11 }, delay: 0.5 } },
  // coffee steams and drifts, rose accent
  { id: 'coffee', Shape: Coffee, left: 18, top: 64, size: 108, depth: 1, tone: 'rose', opacity: 0.85,
    motion: { x: { v: [0, 10, 0, -10, 0], dur: 23 }, y: { v: [0, -10, 0, 9, 0], dur: 17 }, rotate: { v: [0, 0, -7, 0, 0], dur: 19 }, delay: 2.2 } },
  // the A+ badge rocks proudly
  { id: 'aplus', Shape: APlus, left: 42, top: 78, size: 96, depth: 0, tone: 'blue', opacity: 0.7,
    motion: { x: { v: [0, 8, 0, -8, 0], dur: 15 }, y: { v: [0, -12, 0, 9, 0], dur: 6 }, rotate: { v: [0, 8, 0, -8, 0], dur: 9 }, delay: 0.4 } },
  // the clock wobbles, its hands tick for real (see shapes.tsx)
  { id: 'clock', Shape: Clock, left: 90, top: 32, size: 90, depth: 1, tone: 'ink', opacity: 0.7,
    motion: { x: { v: [0, 8, 0, -8, 0], dur: 17 }, y: { v: [0, -9, 0, 8, 0], dur: 14 }, rotate: { v: [0, 7, 0, -7, 0], dur: 10 }, delay: 2.8 } },
  // the grad cap gets tossed, slowly
  { id: 'gradcap', Shape: GradCap, left: 13, top: 44, size: 100, depth: 0, tone: 'olive', opacity: 0.6,
    motion: { x: { v: [0, 9, 0, -9, 0], dur: 21 }, y: { v: [0, -14, 0, 8, 0], dur: 12 }, rotate: { v: [0, -9, 6, 0, 0], dur: 16 }, delay: 1.1 } },
  // the star spins slow and twinkles on its own clock
  { id: 'star', Shape: Star, left: 63, top: 70, size: 84, depth: 0, tone: 'rose', opacity: 0.65,
    motion: { x: { v: [0, 8, 0, -8, 0], dur: 17 }, y: { v: [0, -8, 0, 8, 0], dur: 13 }, rotate: { v: [0, 360], dur: 48, ease: 'linear' }, scale: { v: [1, 1.08, 1], dur: 4.7 }, delay: 0.9 } },
  // the heart beats: two quick thumps, then a rest
  { id: 'heart', Shape: Heart, left: 56, top: 24, size: 80, depth: 0, tone: 'rose', opacity: 0.6,
    motion: { x: { v: [0, 7, 0, -7, 0], dur: 15 }, y: { v: [0, -8, 0, 7, 0], dur: 11 }, scale: { v: [1, 1.14, 1, 1.09, 1, 1], times: [0, 0.12, 0.24, 0.36, 0.48, 1], dur: 2.8, ease: 'easeOut' }, delay: 0 } },
  // the ?! bubble hovers like a thought
  { id: 'bubble', Shape: Bubble, left: 46, top: 10, size: 92, depth: 1, tone: 'olive', opacity: 0.7,
    motion: { x: { v: [0, 11, 0, -11, 0], dur: 19 }, y: { v: [0, -9, 0, 8, 0], dur: 8 }, rotate: { v: [0, -4, 0, 4, 0], dur: 14 }, delay: 2 } },
  // the lightbulb flickers like an idea arriving
  { id: 'bulb', Shape: Bulb, left: 35, top: 15, size: 66, depth: 0, tone: 'ink', opacity: 0.65,
    motion: { x: { v: [0, 8, 0, -8, 0], dur: 17 }, y: { v: [0, -10, 0, 8, 0], dur: 13 }, scale: { v: [1, 1.07, 0.96, 1.08, 1], times: [0, 0.15, 0.3, 0.5, 1], dur: 5.5, ease: 'easeOut' }, delay: 0.6 } },
  // the bell holds still, then rings in a quick burst
  { id: 'bell', Shape: Bell, left: 92, top: 76, size: 64, depth: 0, tone: 'olive', opacity: 0.65,
    motion: { x: { v: [0, 7, 0, -7, 0], dur: 16 }, y: { v: [0, -8, 0, 7, 0], dur: 12 }, rotate: { v: [0, 0, 12, -10, 8, -6, 4, 0, 0], times: [0, 0.55, 0.6, 0.66, 0.72, 0.78, 0.84, 0.92, 1], dur: 6 }, delay: 1.4 } },
  // the diploma rolls gently
  { id: 'diploma', Shape: Diploma, left: 22, top: 86, size: 72, depth: 0, tone: 'blue', opacity: 0.6,
    motion: { x: { v: [0, 9, 0, -9, 0], dur: 19 }, y: { v: [0, -8, 0, 7, 0], dur: 15 }, rotate: { v: [0, 5, 0, -5, 0], dur: 13 }, delay: 0.2 } },
  // the palette sways like it is being held
  { id: 'palette', Shape: Palette, left: 64, top: 88, size: 64, depth: 0, tone: 'ink', opacity: 0.65,
    motion: { x: { v: [0, 8, 0, -8, 0], dur: 16 }, y: { v: [0, -9, 0, 7, 0], dur: 10 }, rotate: { v: [0, -6, 0, 6, 0], dur: 12 }, delay: 1.9 } },
  // the trophy hops on its shelf with a little squash and stretch
  { id: 'trophy', Shape: Trophy, left: 89, top: 12, size: 58, depth: 1, tone: 'blue', opacity: 0.6,
    motion: { x: { v: [0, 6, 0, -6, 0], dur: 18 }, y: { v: [0, -11, 0, 3, 0], times: [0, 0.35, 0.62, 0.78, 1], dur: 5 }, rotate: { v: [0, 4, 0, -4, 0], dur: 13 }, scale: { v: [1, 1, 1.06, 0.97, 1], times: [0, 0.35, 0.62, 0.78, 1], dur: 5 }, delay: 0.9 } },
]

// small handwritten notes, part of the paper
const NOTES = [
  { id: 'n1', text: 'throw me!', left: 66, top: 25, rotate: -7, depth: 2 as const, opacity: 0.55 },
  { id: 'n2', text: 'psst... you can drag the doodles', left: 38, top: 93, rotate: -2, depth: 0 as const, opacity: 0.45 },
]

const TONE: Record<MarkSpec['tone'], string> = {
  ink:   'text-neutral-500 dark:text-neutral-400',
  blue:  'text-[#4A82CC] dark:text-[#95BAE8]',
  olive: 'text-[#749430] dark:text-[#A8BC76]',
  rose:  'text-[#D668A0] dark:text-[#F0A4CC]',
}

const PARALLAX = [8, 18, 32]

// registry of live doodles so a dragged or thrown one can shove the others;
// positions are analytic (home + drag offset), no per-frame layout reads
type RegEntry = { cx: () => number; cy: () => number; r: number; shove: (vx: number, vy: number) => void }
const REG = new Map<string, RegEntry>()

// small screens: fewer, smaller doodles so the strip above the sheet breathes
const MOBILE_KEEP = new Set(['pencil', 'plane', 'rocket', 'coffee', 'heart', 'star', 'gradcap', 'clock'])
const MOBILE_SCALE = 0.72

// small screens: the login UI becomes a bottom sheet, doodles get the top strip
function useIsMobile() {
  const [mob, setMob] = useState(() => window.matchMedia('(max-width: 639px)').matches)
  useEffect(() => {
    const q = window.matchMedia('(max-width: 639px)')
    const fn = () => setMob(q.matches)
    q.addEventListener('change', fn)
    return () => q.removeEventListener('change', fn)
  }, [])
  return mob
}

function Mark({ spec, mx, my, enterDelay, boundsRef }: { spec: MarkSpec; mx: MotionValue<number>; my: MotionValue<number>; enterDelay: number; boundsRef: React.RefObject<HTMLDivElement | null> }) {
  const p = PARALLAX[spec.depth]
  // Parallax strength: suppressed while the doodle is dragged or thrown, and
  // restored on settle only when it is far enough from every edge that the
  // parallax + idle motion can never push it out of the viewport.
  const ps = useMotionValue(1)
  const x = useTransform([mx, ps], ([a, b]) => (a as number) * p * (b as number))
  const y = useTransform([my, ps], ([a, b]) => (a as number) * p * (b as number))
  const m = spec.motion
  const mob = useIsMobile()
  // on phones the bottom sheet owns the lower half: compress homes into the top strip
  const homeTop = mob ? Math.max(spec.top * 0.48, 9.5) : spec.top
  const size = mob ? spec.size * MOBILE_SCALE : spec.size
  const style: MotionStyle = { left: `${spec.left}%`, top: `${homeTop}%`, x, y, translateX: '-50%', translateY: '-50%', zIndex: spec.depth }

  // Hand-rolled throw physics. Framer's momentum lets a fast fling pass the
  // constraint before bouncing, so the release is integrated by hand with a
  // predictive wall test: the painted position never crosses the boundary,
  // velocity reflects on contact - ping pong. dragConstraints + elastic 0
  // clamp the held drag, and onDrag fine-clamps what wrapper motion adds.
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)
  const nodeRef = useRef<HTMLDivElement>(null)
  const phys = useRef({ vx: 0, vy: 0, active: false })

  // bounce boundary inset: room for the idle drift + scale that keep animating
  const idleAmp = Math.max(Math.max(...m.x.v.map(Math.abs)), Math.max(...m.y.v.map(Math.abs)))
  const scaleHead = ((Math.max(...(m.scale?.v ?? [1])) - 1) * spec.size) / 2
  const margin = idleAmp + scaleHead + 6

  const settleParallax = () => {
    const node = nodeRef.current
    const bounds = boundsRef.current
    if (!node || !bounds) return
    const el = node.getBoundingClientRect()
    const cont = bounds.getBoundingClientRect()
    const need = p + margin + 8
    const clear = Math.min(el.left - cont.left, cont.right - el.right, el.top - cont.top, cont.bottom - el.bottom)
    if (clear > need) animate(ps, 1, { duration: 0.5, ease: 'easeOut' })
  }

  // doodle-doodle contact: shove whatever this one crashes into
  const contacts = useRef(new Set<string>())
  const lastDrag = useRef<{ x: number; y: number; t: number } | null>(null)
  const radius = spec.size * 0.42

  const checkContacts = (vx: number, vy: number) => {
    const ax = window.innerWidth * (spec.left / 100) + dragX.get()
    const ay = window.innerHeight * (spec.top / 100) + dragY.get()
    for (const [id, o] of REG) {
      if (id === spec.id) continue
      const dx = o.cx() - ax
      const dy = o.cy() - ay
      const dist = Math.hypot(dx, dy) || 1
      const touching = dist < o.r + radius
      if (touching && !contacts.current.has(id)) {
        contacts.current.add(id)
        const speed = Math.hypot(vx, vy)
        const sh = Math.max(150, speed * 0.55)
        o.shove((dx / dist) * sh, (dy / dist) * sh)
        // momentum transfer: the crasher slows down too
        phys.current.vx *= 0.8
        phys.current.vy *= 0.8
      } else if (!touching) {
        contacts.current.delete(id)
      }
    }
  }

  useEffect(() => {
    REG.set(spec.id, {
      cx: () => window.innerWidth * (spec.left / 100) + dragX.get(),
      cy: () => window.innerHeight * (spec.top / 100) + dragY.get(),
      r: spec.size * 0.42,
      shove: (vx, vy) => {
        phys.current.vx += vx
        phys.current.vy += vy
        phys.current.active = true
      },
    })
    return () => { REG.delete(spec.id) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // fine clamp while held: runs after framer's own write, so it wins the frame
  const onDrag = () => {
    const node = nodeRef.current
    const bounds = boundsRef.current
    if (!node || !bounds) return
    const el = node.getBoundingClientRect()
    const cont = bounds.getBoundingClientRect()
    const sx = el.width / (node.offsetWidth || 1) || 1
    const sy = el.height / (node.offsetHeight || 1) || 1
    if (el.left < cont.left) dragX.set(dragX.get() + (cont.left - el.left) / sx)
    else if (el.right > cont.right) dragX.set(dragX.get() - (el.right - cont.right) / sx)
    if (el.top < cont.top) dragY.set(dragY.get() + (cont.top - el.top) / sy)
    else if (el.bottom > cont.bottom) dragY.set(dragY.get() - (el.bottom - cont.bottom) / sy)
    // drag velocity for shoves
    const now = performance.now()
    const lx = dragX.get()
    const ly = dragY.get()
    const last = lastDrag.current
    if (last && now > last.t) {
      checkContacts(((lx - last.x) / (now - last.t)) * 1000, ((ly - last.y) / (now - last.t)) * 1000)
    }
    lastDrag.current = { x: lx, y: ly, t: now }
  }

  useAnimationFrame((_, delta) => {
    const ph = phys.current
    if (!ph.active) return
    const node = nodeRef.current
    const bounds = boundsRef.current
    if (!node || !bounds) return
    const dt = Math.min(delta, 64) / 1000
    // Wall test in DRAG-OFFSET space, not rendered-box space: the idle wrapper
    // keeps wobbling the rendered box, and testing that re-triggered the bounce
    // forever (the post-throw jitter). Here only the doodle's own velocity can
    // bounce it, so it settles. The margin guarantees the rendered box (drift
    // and all) still never crosses the viewport edge.
    const el = node.getBoundingClientRect()
    const cont = bounds.getBoundingClientRect()
    const sx = el.width / (node.offsetWidth || 1) || 1
    const sy = el.height / (node.offsetHeight || 1) || 1
    const x0 = dragX.get()
    const y0 = dragY.get()
    const minX = x0 + (cont.left + margin - el.left) / sx
    const maxX = x0 + (cont.right - margin - el.right) / sx
    const minY = y0 + (cont.top + margin - el.top) / sy
    const maxY = y0 + (cont.bottom - margin - el.bottom) / sy
    let nx = x0 + ph.vx * dt
    let ny = y0 + ph.vy * dt
    if (nx > maxX) { nx = maxX; ph.vx = -Math.abs(ph.vx) * 0.55 }
    else if (nx < minX) { nx = minX; ph.vx = Math.abs(ph.vx) * 0.55 }
    if (ny > maxY) { ny = maxY; ph.vy = -Math.abs(ph.vy) * 0.55 }
    else if (ny < minY) { ny = minY; ph.vy = Math.abs(ph.vy) * 0.55 }
    dragX.set(nx)
    dragY.set(ny)
    checkContacts(ph.vx, ph.vy)
    const decay = Math.exp(-dt / 0.22)
    ph.vx *= decay
    ph.vy *= decay
    if (Math.hypot(ph.vx, ph.vy) < 30) {
      // rest cleanly: clamp inside the current bounds and stop
      ph.active = false
      dragX.set(Math.min(Math.max(dragX.get(), minX), maxX))
      dragY.set(Math.min(Math.max(dragY.get(), minY), maxY))
      settleParallax()
    }
  })

  const onDragStart = () => {
    phys.current.active = false
    lastDrag.current = null
    animate(ps, 0, { duration: 0.2, ease: 'easeOut' })
  }

  const onDragEnd = (_e: unknown, info: PanInfo) => {
    const node = nodeRef.current
    if (!node) return
    const el = node.getBoundingClientRect()
    const sx = el.width / (node.offsetWidth || 1) || 1
    const sy = el.height / (node.offsetHeight || 1) || 1
    // cap the throw so a violent fling stays readable
    const cap = 4200
    const vx = Math.max(-cap, Math.min(cap, info.velocity.x / sx))
    const vy = Math.max(-cap, Math.min(cap, info.velocity.y / sy))
    if (Math.hypot(vx, vy) > 40) {
      phys.current = { vx, vy, active: true }
    } else {
      settleParallax()
    }
  }

  return (
    <motion.div className="absolute" style={style}>
      <motion.div
        animate={{
          x: m.x.v, y: m.y.v,
          rotate: m.rotate?.v ?? 0,
          scale: m.scale?.v ?? 1,
        }}
        transition={{
          x: { duration: m.x.dur, times: m.x.times, ease: m.x.ease ?? 'easeInOut', delay: m.delay + enterDelay, repeat: Infinity },
          y: { duration: m.y.dur, times: m.y.times, ease: m.y.ease ?? 'easeInOut', delay: m.delay + enterDelay, repeat: Infinity },
          rotate: { duration: m.rotate?.dur ?? 0, times: m.rotate?.times, ease: m.rotate?.ease ?? 'easeInOut', delay: m.delay + enterDelay, repeat: Infinity },
          scale: { duration: m.scale?.dur ?? 0, times: m.scale?.times, ease: m.scale?.ease ?? 'easeInOut', delay: m.delay + enterDelay, repeat: Infinity },
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: spec.opacity, scale: 1 }}
          transition={{ type: 'spring', stiffness: 60, damping: 14, delay: enterDelay }}
          drag
          dragConstraints={boundsRef}
          dragMomentum={false}
          dragElastic={0}
          onDragStart={onDragStart}
          onDrag={onDrag}
          onDragEnd={onDragEnd}
          whileHover={{ scale: 1.16, rotate: 5, opacity: Math.min(1, spec.opacity + 0.25) }}
          whileTap={{ scale: 0.94 }}
          whileDrag={{ zIndex: 40, opacity: 1 }}
          ref={nodeRef}
          className={`cursor-grab active:cursor-grabbing touch-none ${TONE[spec.tone]}`}
          style={{ width: size, height: size, x: dragX, y: dragY, willChange: 'transform, opacity' }}
        >
          <spec.Shape className="h-full w-full" />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

function Note({ note, mx, my }: { note: (typeof NOTES)[number]; mx: MotionValue<number>; my: MotionValue<number> }) {
  const p = PARALLAX[note.depth]
  const x = useTransform(mx, (v) => v * p)
  const y = useTransform(my, (v) => v * p)
  const mob = useIsMobile()
  return (
    <motion.div
      className="absolute font-hand select-none text-neutral-500 dark:text-neutral-400"
      style={{
        left: `${note.left}%`, top: `${mob ? note.top * 0.48 : note.top}%`, x, y, translateX: '-50%',
        rotate: note.rotate, opacity: note.opacity, zIndex: note.depth,
        fontSize: 27, width: 'max-content', maxWidth: '80vw', textAlign: 'center',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: note.opacity }}
      transition={{ delay: 1.6, duration: 1.2 }}
    >
      <motion.div
        animate={{ y: [0, -4, 0], rotate: [0, -1.5, 0, 1.2, 0] }}
        transition={{
          y: { duration: 5, delay: note.depth, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 7, delay: note.depth + 0.6, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        {note.text}
      </motion.div>
    </motion.div>
  )
}

export default function LoginBackground() {
  const mob = useIsMobile()
  const ref = useRef<HTMLDivElement>(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 40, damping: 16, mass: 0.6 })
  const my = useSpring(rawY, { stiffness: 40, damping: 16, mass: 0.6 })

  const onMove = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    // clamp: a real pointer cannot leave the viewport, keep parallax in range
    rawX.set(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)))
    rawY.set(Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)))
  }

  const sheenX = useTransform(mx, (v) => 50 + v * 6)
  const sheenY = useTransform(my, (v) => 40 + v * 6)
  const sheen = useMotionTemplate`radial-gradient(120% 90% at ${sheenX}% ${sheenY}%, rgba(74,130,204,0.06) 0%, transparent 55%)`

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      className="fixed inset-0 select-none overflow-hidden bg-[#fbf9f4] dark:bg-[#1a1a1a]"
      aria-hidden
    >
      <motion.div className="absolute inset-0" style={{ background: sheen }} />
      {MARKS.filter((m) => !mob || MOBILE_KEEP.has(m.id)).map((m, i) => (
        <Mark key={m.id} spec={m} mx={mx} my={my} enterDelay={0.12 + i * 0.09} boundsRef={ref} />
      ))}
      {NOTES.map((n) => (
        <Note key={n.id} note={n} mx={mx} my={my} />
      ))}
      {/* the login card mounts above this layer */}
    </div>
  )
}
