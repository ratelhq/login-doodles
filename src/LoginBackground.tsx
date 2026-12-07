import { useRef } from 'react'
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

function Mark({ spec, mx, my, enterDelay, boundsRef }: { spec: MarkSpec; mx: MotionValue<number>; my: MotionValue<number>; enterDelay: number; boundsRef: React.RefObject<HTMLDivElement | null> }) {
  const p = PARALLAX[spec.depth]
  // Parallax strength: suppressed while the doodle is dragged or thrown, and
  // restored on settle only when it is far enough from every edge that the
  // parallax + idle motion can never push it out of the viewport.
  const ps = useMotionValue(1)
  const x = useTransform([mx, ps], ([a, b]) => (a as number) * p * (b as number))
  const y = useTransform([my, ps], ([a, b]) => (a as number) * p * (b as number))
  const m = spec.motion
  const style: MotionStyle = { left: `${spec.left}%`, top: `${spec.top}%`, x, y, translateX: '-50%', translateY: '-50%', zIndex: spec.depth }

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
  }

  useAnimationFrame((_, delta) => {
    const ph = phys.current
    if (!ph.active) return
    const node = nodeRef.current
    const bounds = boundsRef.current
    if (!node || !bounds) return
    const dt = Math.min(delta, 64) / 1000
    // current committed box, then predict this frame's step and clamp the
    // TARGET before painting: the wall is never crossed, even for a frame
    const el = node.getBoundingClientRect()
    const cont = bounds.getBoundingClientRect()
    const sx = el.width / (node.offsetWidth || 1) || 1
    const sy = el.height / (node.offsetHeight || 1) || 1
    const stepX = ph.vx * dt * sx
    const stepY = ph.vy * dt * sy
    if (el.left + stepX < cont.left + margin) { dragX.set(dragX.get() + (cont.left + margin - el.left) / sx); ph.vx = Math.abs(ph.vx) * 0.55 }
    else if (el.right + stepX > cont.right - margin) { dragX.set(dragX.get() - (el.right - (cont.right - margin)) / sx); ph.vx = -Math.abs(ph.vx) * 0.55 }
    else dragX.set(dragX.get() + ph.vx * dt)
    if (el.top + stepY < cont.top + margin) { dragY.set(dragY.get() + (cont.top + margin - el.top) / sy); ph.vy = Math.abs(ph.vy) * 0.55 }
    else if (el.bottom + stepY > cont.bottom - margin) { dragY.set(dragY.get() - (el.bottom - (cont.bottom - margin)) / sy); ph.vy = -Math.abs(ph.vy) * 0.55 }
    else dragY.set(dragY.get() + ph.vy * dt)
    const decay = Math.exp(-dt / 0.22)
    ph.vx *= decay
    ph.vy *= decay
    if (Math.hypot(ph.vx, ph.vy) < 30) {
      ph.active = false
      settleParallax()
    }
  })

  const onDragStart = () => {
    phys.current.active = false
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
          style={{ width: spec.size, height: spec.size, x: dragX, y: dragY, willChange: 'transform, opacity' }}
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
  return (
    <motion.div
      className="absolute font-hand select-none text-neutral-500 dark:text-neutral-400"
      style={{
        left: `${note.left}%`, top: `${note.top}%`, x, y, translateX: '-50%',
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
      {MARKS.map((m, i) => (
        <Mark key={m.id} spec={m} mx={mx} my={my} enterDelay={0.12 + i * 0.09} boundsRef={ref} />
      ))}
      {NOTES.map((n) => (
        <Note key={n.id} note={n} mx={mx} my={my} />
      ))}
      {/* the login card mounts above this layer */}
    </div>
  )
}
