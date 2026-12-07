import { useRef } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  type MotionValue,
  type MotionStyle,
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

type Motion = {
  x: number[]
  y: number[]
  rotate?: number[]
  scale?: number[]
  dur: number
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

const drift = (dx: number, dy: number, rot: number, dur: number, delay: number): Motion => ({
  x: [0, dx, 0, -dx, 0],
  y: [0, -dy, 0, dy * 0.6, 0],
  rotate: [0, rot, 0, -rot, 0],
  dur,
  delay,
})

const MARKS: MarkSpec[] = [
  // the pencil leads: near layer, team blue, slow confident sway
  { id: 'pencil', Shape: Pencil, left: 8, top: 15, size: 150, depth: 2, tone: 'blue', opacity: 0.95,
    motion: { x: [0, 12, 5, 16, 0, -13, -6, -16, 0], y: [0, -20, -8, -26, 4, 10, 16, -6, 0], rotate: [0, 5, 2, 7, 0, -6, -2, -7, 0], dur: 19, delay: 0 } },
  // the paper plane rides a long curved glide and tumbles gently
  { id: 'plane', Shape: PaperPlane, left: 72, top: 9, size: 140, depth: 2, tone: 'ink', opacity: 0.85,
    motion: { x: [0, 44, 10, -30, 0], y: [0, -18, 14, 6, 0], rotate: [0, -10, 4, 14, 0], dur: 30, delay: 0.8 } },
  // the nerdy book breathes, mid layer
  { id: 'book', Shape: Book, left: 82, top: 55, size: 130, depth: 1, tone: 'olive', opacity: 0.8,
    motion: { x: [0, 12, 0, -12, 0], y: [0, -13, 0, 10, 0], scale: [1, 1.05, 1, 0.98, 1], dur: 22, delay: 1.6 } },
  // the rocket bobs like it is deciding whether to launch
  { id: 'rocket', Shape: Rocket, left: 26, top: 30, size: 120, depth: 1, tone: 'blue', opacity: 0.8,
    motion: { x: [0, 6, 0, -6, 0], y: [0, -16, 0, 12, 0], rotate: [0, 3, 0, -3, 0], dur: 16, delay: 0.5 } },
  // coffee steams and drifts, rose accent
  { id: 'coffee', Shape: Coffee, left: 18, top: 64, size: 108, depth: 1, tone: 'rose', opacity: 0.85,
    motion: { x: [0, 10, 0, -10, 0], y: [0, -10, 0, 9, 0], rotate: [0, 0, -7, 0, 0], dur: 24, delay: 2.2 } },
  // the A+ badge rocks proudly
  { id: 'aplus', Shape: APlus, left: 42, top: 78, size: 96, depth: 0, tone: 'blue', opacity: 0.7,
    motion: { x: [0, 8, 0, -8, 0], y: [0, -12, 0, 9, 0], rotate: [0, 8, 0, -8, 0], dur: 21, delay: 0.4 } },
  // the clock wobbles like a bell about to ring
  { id: 'clock', Shape: Clock, left: 90, top: 32, size: 90, depth: 1, tone: 'ink', opacity: 0.7,
    motion: { x: [0, 8, 0, -8, 0], y: [0, -9, 0, 8, 0], rotate: [0, 7, 0, -7, 0], dur: 18, delay: 2.8 } },
  // the grad cap gets tossed, slowly
  { id: 'gradcap', Shape: GradCap, left: 13, top: 44, size: 100, depth: 0, tone: 'olive', opacity: 0.6,
    motion: { x: [0, 9, 0, -9, 0], y: [0, -14, 0, 8, 0], rotate: [0, -9, 6, 0, 0], dur: 26, delay: 1.1 } },
  // the star does a slow proud spin
  { id: 'star', Shape: Star, left: 63, top: 70, size: 84, depth: 0, tone: 'rose', opacity: 0.65,
    motion: { x: [0, 8, 0, -8, 0], y: [0, -8, 0, 8, 0], rotate: [0, 120, 240, 360], dur: 44, delay: 0.9 } },
  // the heart has a heartbeat
  { id: 'heart', Shape: Heart, left: 56, top: 24, size: 80, depth: 0, tone: 'rose', opacity: 0.6,
    motion: { x: [0, 7, 0, -7, 0], y: [0, -8, 0, 7, 0], scale: [1, 1.09, 1, 1.04, 1], dur: 9, delay: 0 } },
  // the ?! bubble hovers like a thought
  { id: 'bubble', Shape: Bubble, left: 46, top: 10, size: 92, depth: 1, tone: 'olive', opacity: 0.7,
    motion: { x: [0, 11, 0, -11, 0], y: [0, -9, 0, 8, 0], rotate: [0, -4, 0, 4, 0], dur: 20, delay: 2 } },
  // the lightbulb flickers like an idea arriving
  { id: 'bulb', Shape: Bulb, left: 35, top: 15, size: 66, depth: 0, tone: 'ink', opacity: 0.65,
    motion: { x: [0, 8, 0, -8, 0], y: [0, -10, 0, 8, 0], scale: [1, 1.07, 0.97, 1.05, 1], dur: 11, delay: 0.6 } },
  // the bell rings in little bursts, then holds still
  { id: 'bell', Shape: Bell, left: 92, top: 76, size: 64, depth: 0, tone: 'olive', opacity: 0.65,
    motion: { x: [0, 7, 0, -7, 0], y: [0, -8, 0, 7, 0], rotate: [0, 0, 11, -9, 7, 0, 0], dur: 8, delay: 1.4 } },
  // the diploma rolls gently
  { id: 'diploma', Shape: Diploma, left: 22, top: 86, size: 72, depth: 0, tone: 'blue', opacity: 0.6,
    motion: { x: [0, 9, 0, -9, 0], y: [0, -8, 0, 7, 0], rotate: [0, 5, 0, -5, 0], dur: 23, delay: 0.2 } },
  // the palette sways like it is being held
  { id: 'palette', Shape: Palette, left: 64, top: 88, size: 64, depth: 0, tone: 'ink', opacity: 0.65,
    motion: { x: [0, 8, 0, -8, 0], y: [0, -9, 0, 7, 0], rotate: [0, -6, 0, 6, 0], dur: 19, delay: 1.9 } },
  // the trophy bounces on its shelf
  { id: 'trophy', Shape: Trophy, left: 89, top: 12, size: 58, depth: 1, tone: 'blue', opacity: 0.6,
    motion: { x: [0, 6, 0, -6, 0], y: [0, -11, 0, 4, 0], scale: [1, 1.05, 1, 0.98, 1], dur: 14, delay: 0.9 } },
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
  const x = useTransform(mx, (v) => v * p)
  const y = useTransform(my, (v) => v * p)
  const m = spec.motion
  const style: MotionStyle = { left: `${spec.left}%`, top: `${spec.top}%`, x, y, translateX: '-50%', translateY: '-50%', zIndex: spec.depth }

  return (
    <motion.div className="absolute" style={style}>
      <motion.div
        animate={{
          x: m.x, y: m.y,
          rotate: m.rotate ?? 0,
          scale: m.scale ?? 1,
        }}
        transition={{ duration: m.dur, delay: m.delay + enterDelay, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 26 }}
          animate={{ opacity: spec.opacity, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 60, damping: 14, delay: enterDelay }}
          drag
          dragConstraints={boundsRef}
          dragMomentum
          dragElastic={0.45}
          dragTransition={{ bounceStiffness: 300, bounceDamping: 12 }}
          whileHover={{ scale: 1.16, rotate: 5, opacity: Math.min(1, spec.opacity + 0.25) }}
          whileTap={{ scale: 0.94 }}
          whileDrag={{ scale: 1.1, zIndex: 40, opacity: 1 }}
          className={`cursor-grab active:cursor-grabbing touch-none ${TONE[spec.tone]}`}
          style={{ width: spec.size, height: spec.size, willChange: 'transform, opacity' }}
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
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 5, delay: note.depth, repeat: Infinity, ease: 'easeInOut' }}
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
    rawX.set(((e.clientX - r.left) / r.width - 0.5) * 2)
    rawY.set(((e.clientY - r.top) / r.height - 0.5) * 2)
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
