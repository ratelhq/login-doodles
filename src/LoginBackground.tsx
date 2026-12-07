import { useEffect, useRef, useState } from 'react'
import { DOODLES, type DoodleName } from './shapes'

/**
 * Calm, fixed doodle background.
 * - The layer is position:fixed, nothing scrolls or shifts with the page.
 * - Doodles sit at fixed "home" spots around the login card and never react
 *   to dragging. On desktop they drift away from the mouse when it comes
 *   close (soft spring + gentle overshoot), then settle back home.
 * - When a doodle is "awake" (mouse close / tapped) it plays one small
 *   hand-drawn animation (class .awake, see index.css).
 * - Phone: a few doodles, a very slow drift, tap one to wake it.
 */

// f: how far from the card edge toward the screen edge (0..1); y: viewport fraction
type Desk = { side: -1 | 1; f: number; y: number; s: number; rot: number }
type Mob = { x: number; y: number; s: number; rot: number }
type Def = { name: DoodleName; desk?: Desk; mob?: Mob }

// each doodle has its own size; left and right zig-zag so it reads as a loose, hand-placed scatter
const DEFS: Def[] = [
  // left side, top to bottom
  { name: 'Cap', desk: { side: -1, f: 0.4, y: 0.08, s: 0.65, rot: 12 }, mob: { x: 0.5, y: 0.055, s: 0.8, rot: 8 } },
  { name: 'Folder', desk: { side: -1, f: 0.82, y: 0.2, s: 0.75, rot: -5 } },
  { name: 'Blob', desk: { side: -1, f: 0.45, y: 0.34, s: 1.1, rot: -4 }, mob: { x: 0.16, y: 0.08, s: 1.15, rot: -5 } },
  { name: 'Pencil', desk: { side: -1, f: 0.82, y: 0.49, s: 0.75, rot: -8 } },
  { name: 'Plane', desk: { side: -1, f: 0.3, y: 0.62, s: 0.65, rot: 6 } },
  { name: 'Book', desk: { side: -1, f: 0.7, y: 0.75, s: 0.9, rot: -5 }, mob: { x: 0.85, y: 0.085, s: 0.85, rot: 6 } },
  { name: 'Phones', desk: { side: -1, f: 0.3, y: 0.88, s: 0.7, rot: -6 } },
  // right side
  { name: 'Bulb', desk: { side: 1, f: 0.55, y: 0.08, s: 0.65, rot: 5 }, mob: { x: 0.85, y: 0.93, s: 0.75, rot: 4 } },
  { name: 'Quiz', desk: { side: 1, f: 0.85, y: 0.2, s: 0.75, rot: 6 } },
  { name: 'Alarm', desk: { side: 1, f: 0.35, y: 0.33, s: 0.85, rot: 7 } },
  { name: 'Calendar', desk: { side: 1, f: 0.78, y: 0.48, s: 0.75, rot: -5 } },
  { name: 'Exam', desk: { side: 1, f: 0.3, y: 0.62, s: 0.8, rot: -6 } },
  { name: 'Calc', desk: { side: 1, f: 0.78, y: 0.75, s: 0.7, rot: 6 } },
  { name: 'Mug', desk: { side: 1, f: 0.4, y: 0.88, s: 0.7, rot: 4 }, mob: { x: 0.16, y: 0.93, s: 0.85, rot: -4 } },
]

export const DESKTOP_MIN = 820
export const CARD_W = 440

type Item = {
  el: HTMLDivElement | null
  hx: number; hy: number; size: number; rot: number
  ox: number; oy: number; vx: number; vy: number
  awake: boolean; calmAt: number; phase: number
}

function layout(vw: number, vh: number) {
  const mobile = vw < DESKTOP_MIN
  const out: { name: DoodleName; hx: number; hy: number; size: number; rot: number }[] = []
  // keep every doodle (plus its overflow bits like the speech bubble) fully on screen
  const fit = (hx: number, hy: number, size: number) => {
    const pad = size * 0.62
    return { hx: Math.min(Math.max(hx, pad), vw - pad), hy: Math.min(Math.max(hy, pad), vh - pad - 22) }
  }
  if (mobile) {
    const unit = Math.min(Math.max(vw * 0.16, 52), 68)
    for (const d of DEFS) {
      if (!d.mob) continue
      if (vh < 720 && d.mob.y > 0.5) continue // short phones: no room below the form
      const size = unit * d.mob.s
      out.push({ name: d.name, ...fit(d.mob.x * vw, d.mob.y * vh, size), size, rot: d.mob.rot })
    }
  } else {
    const card = Math.min(CARD_W, vw - 48)
    const side = (vw - card) / 2
    const unit = Math.min(Math.max(Math.min(side * 0.36, vh * 0.13), 58), 104)
    for (const d of DEFS) {
      if (!d.desk) continue
      const size = unit * d.desk.s
      const x = vw / 2 + d.desk.side * (card / 2 + side * (0.12 + 0.76 * d.desk.f))
      out.push({ name: d.name, ...fit(x, d.desk.y * vh, size), size, rot: d.desk.rot })
    }
  }
  return { mobile, list: out }
}

export default function LoginBackground() {
  const [dims, setDims] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  const items = useRef<Item[]>([])
  const els = useRef<(HTMLDivElement | null)[]>([])
  const ptr = useRef<{ x: number; y: number; on: boolean; until: number }>({ x: -999, y: -999, on: false, until: 0 })
  const { mobile, list } = layout(dims.w, dims.h)

  // keep the layer fixed: ignore soft-keyboard height changes on phones
  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const typing = document.activeElement instanceof HTMLInputElement
      setDims((d) => (typing && w === d.w ? d : { w, h }))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // sync physics items with layout
  useEffect(() => {
    items.current = list.map((l, i) => {
      const old = items.current[i]
      return {
        el: els.current[i] ?? null,
        hx: l.hx, hy: l.hy, size: l.size, rot: l.rot,
        ox: old?.ox ?? 0, oy: old?.oy ?? 0, vx: old?.vx ?? 0, vy: old?.vy ?? 0,
        awake: false, calmAt: 0, phase: i * 1.7,
      }
    })
  }, [dims.w, dims.h]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') ptr.current = { x: e.clientX, y: e.clientY, on: true, until: 0 }
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') ptr.current = { x: e.clientX, y: e.clientY, on: true, until: performance.now() + 450 }
    }
    const onLeave = () => (ptr.current.on = false)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)

    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.032)
      last = now
      const p = ptr.current
      if (p.on && p.until && now > p.until) p.on = false
      const R = mobile ? 120 : 150
      // protected zone: the form (plus a margin) is off limits, even when pushed by the mouse
      const fr = document.querySelector('[data-form]')?.getBoundingClientRect()
      for (const it of items.current) {
        if (!it.el) continue
        const cx = it.hx + it.ox
        const cy = it.hy + it.oy
        let ax = -30 * it.ox - 8 * it.vx
        let ay = -30 * it.oy - 8 * it.vy
        let near = false
        if (p.on && !reduce) {
          const dx = cx - p.x
          const dy = cy - p.y
          const d = Math.hypot(dx, dy) || 1
          if (d < R) {
            const f = 1900 * Math.pow(1 - d / R, 1.5)
            ax += (dx / d) * f
            ay += (dy / d) * f
          }
          near = d < it.size * 0.5 + 60
        }
        it.vx += ax * dt
        it.vy += ay * dt
        it.ox += it.vx * dt
        it.oy += it.vy * dt
        if (fr) {
          const m = it.size * 0.52 + 12
          const L = fr.left - m, Rr = fr.right + m, T = fr.top - m, B = fr.bottom + m
          const x = it.hx + it.ox
          const y = it.hy + it.oy
          if (x > L && x < Rr && y > T && y < B) {
            const dl = x - L, dr = Rr - x, dtp = y - T, db = B - y
            const mn = Math.min(dl, dr, dtp, db)
            if (mn === dl) { it.ox -= dl; it.vx = Math.min(it.vx, 0) }
            else if (mn === dr) { it.ox += dr; it.vx = Math.max(it.vx, 0) }
            else if (mn === dtp) { it.oy -= dtp; it.vy = Math.min(it.vy, 0) }
            else { it.oy += db; it.vy = Math.max(it.vy, 0) }
          }
        }
        if (near) {
          it.calmAt = now + 1700
          if (!it.awake) {
            it.awake = true
            it.el.classList.add('awake')
          }
        } else if (it.awake && now > it.calmAt) {
          it.awake = false
          it.el.classList.remove('awake')
        }
        // no room (e.g. short phone, form fills the screen): hide instead of spilling off screen
        const gone = it.hy + it.oy < it.size * 0.45 || it.hy + it.oy > window.innerHeight - it.size * 0.45
        it.el.style.visibility = gone ? 'hidden' : 'visible'
        // phones: a very slow float so the page does not feel dead
        const t = now / 1000
        const fx = mobile && !reduce ? Math.sin(t * 0.55 + it.phase) * 5 : 0
        const fy = mobile && !reduce ? Math.cos(t * 0.42 + it.phase * 1.3) * 5 : 0
        const tilt = Math.max(-10, Math.min(10, it.vx * 0.05))
        it.el.style.transform = `translate3d(${(it.hx + it.ox + fx - it.size / 2).toFixed(2)}px, ${(it.hy + it.oy + fy - it.size / 2).toFixed(2)}px, 0) rotate(${(it.rot + tilt).toFixed(2)}deg)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }, [mobile])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {list.map((l, i) => {
        const Comp = DOODLES[l.name]
        return (
          <div
            key={`${mobile}-${l.name}`}
            ref={(el) => {
              els.current[i] = el
              if (items.current[i]) items.current[i].el = el
            }}
            className={`doodle doodle-${l.name.toLowerCase()} absolute left-0 top-0`}
            style={{
              width: l.size,
              height: l.size,
              transform: `translate3d(${l.hx - l.size / 2}px, ${l.hy - l.size / 2}px, 0) rotate(${l.rot}deg)`,
              animationDelay: `${i * 90}ms`,
            }}
          >
            <Comp />
          </div>
        )
      })}
      <p className="font-hand absolute inset-x-0 bottom-3 text-center text-[19px] text-[var(--hint)]">
        {mobile ? (dims.h < 720 ? '' : 'psst... tap a doodle') : 'psst... try to catch a doodle'}
      </p>
    </div>
  )
}
