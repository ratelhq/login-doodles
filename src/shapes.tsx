import rough from 'roughjs'
import type { ReactNode } from 'react'

/**
 * Hand-drawn doodle marks, rendered through rough.js so every stroke has the
 * sketchy Excalidraw wobble. Deterministic seeds keep each doodle stable
 * across renders. All strokes use currentColor, so Tailwind text-color
 * classes on the wrapper set the tone, light or dark.
 */

const g = rough.generator()

const base = (seed: number, extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  roughness: 1.6,
  bowing: 1.3,
  stroke: 'currentColor',
  strokeWidth: 2.4,
  seed,
  ...extra,
})

const hatched = { fill: 'currentColor', fillStyle: 'hachure', hachureGap: 5.5, fillWeight: 1.1 }

const P = (drawable: unknown) => g.toPaths(drawable as never)

function Ds({ d, fillOpacity = 0.3 }: { d: { d: string; stroke?: string; strokeWidth?: number; fill?: string }[]; fillOpacity?: number }) {
  return (
    <>
      {d.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.fill && p.fill !== 'none' ? p.fill : 'none'}
          fillOpacity={fillOpacity}
          stroke={p.stroke && p.stroke !== 'none' ? p.stroke : 'none'}
          strokeWidth={p.strokeWidth ?? 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </>
  )
}

function Eyes({ x1, x2, y, r = 2.3 }: { x1: number; x2: number; y: number; r?: number }) {
  return (
    <>
      <circle cx={x1} cy={y} r={r} fill="currentColor" />
      <circle cx={x2} cy={y} r={r} fill="currentColor" />
    </>
  )
}

function Smile({ x, y, w = 12 }: { x: number; y: number; w?: number }) {
  return (
    <path
      d={`M ${x - w / 2} ${y} Q ${x} ${y + w * 0.62} ${x + w / 2} ${y}`}
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      fill="none"
    />
  )
}

function Svg({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden>
      {children}
    </svg>
  )
}

const HAND = 'Caveat, cursive'

// ---------------------------------------------------------------- pencil
const pencilBody = P(g.rectangle(38, 26, 24, 50, base(11, hatched)))
const pencilCone = P(g.polygon([[38, 26], [50, 8], [62, 26]], base(12, hatched)))
const pencilFerrule = P(g.line(38, 70, 62, 70, base(13)))
const pencilEraser = P(g.rectangle(40, 76, 20, 9, base(14, hatched)))
export function Pencil({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g transform="rotate(-10 50 50)">
        <Ds d={pencilBody} />
        <Ds d={pencilCone} />
        <path d="M46.5 13 L50 6.5 L53.5 13 Z" fill="currentColor" stroke="none" />
        <Ds d={pencilFerrule} />
        <Ds d={pencilEraser} />
        <Eyes x1={46} x2={54} y={46} />
        <Smile x={50} y={53} w={11} />
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ paper plane
const planeBody = P(g.polygon([[12, 40], [90, 18], [56, 86], [46, 60]], base(21)))
const planeFold = P(g.line(90, 18, 46, 60, base(22)))
export function PaperPlane({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g transform="rotate(8 50 50)">
        <path
          d="M16 66 q -12 4 -8 13 q 3 8 -7 10"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray="1 7"
          fill="none"
          opacity={0.7}
          style={{ animation: 'doodle-trail 2.2s linear infinite' }}
        />
        <Ds d={planeBody} />
        <Ds d={planeFold} />
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------- nerdy book
const bookLeft = P(g.path('M18 38 Q 33 30 49 38 L 49 76 Q 33 68 18 75 Z', base(31, hatched)))
const bookRight = P(g.path('M51 38 Q 67 30 82 38 L 82 75 Q 67 68 51 76 Z', base(32, hatched)))
const bookSpine = P(g.line(49.5, 38, 49.5, 76, base(33)))
const glassL = P(g.circle(37, 50, 13, base(34)))
const glassR = P(g.circle(63, 50, 13, base(35)))
const glassBridge = P(g.line(43.5, 50, 56.5, 50, base(36)))
const glassTempleL = P(g.line(30.5, 48, 22, 44, base(37)))
const glassTempleR = P(g.line(69.5, 48, 78, 44, base(38)))
export function Book({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <Ds d={bookLeft} />
      <Ds d={bookRight} />
      <Ds d={bookSpine} />
      <Ds d={glassL} />
      <Ds d={glassR} />
      <Ds d={glassBridge} />
      <Ds d={glassTempleL} />
      <Ds d={glassTempleR} />
      <Smile x={50} y={62} w={10} />
    </Svg>
  )
}

// ---------------------------------------------------------------- coffee
const coffeeCup = P(g.path('M30 42 L33 70 Q34 78 42 78 L60 78 Q68 78 69 70 L72 42', base(41, hatched)))
const coffeeRim = P(g.ellipse(51, 42, 42, 9, base(42)))
const coffeeHandle = P(g.path('M72 48 Q 86 50 84 60 Q 82 69 71 66', base(43)))
const coffeeSaucer = P(g.line(26, 86, 76, 86, base(44)))
const coffeeSteam1 = P(g.path('M43 32 q 4 -5 0 -10 q -3 -4 1 -8', base(45)))
const coffeeSteam2 = P(g.path('M59 32 q 4 -5 0 -10 q -3 -4 1 -8', base(46)))
export function Coffee({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <Ds d={coffeeCup} />
      <Ds d={coffeeRim} />
      <Ds d={coffeeHandle} />
      <Ds d={coffeeSaucer} />
      <g style={{ animation: 'doodle-steam 2.6s ease-out infinite' }}>
        <Ds d={coffeeSteam1} />
      </g>
      <g style={{ animation: 'doodle-steam 2.6s ease-out infinite', animationDelay: '1.3s' }}>
        <Ds d={coffeeSteam2} />
      </g>
      <path d="M42 58 q 3.5 -4.5 7 0" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <path d="M54 58 q 3.5 -4.5 7 0" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" fill="none" />
    </Svg>
  )
}

// ------------------------------------------------------------------ A+
const aplusCircle = P(g.circle(50, 50, 62, base(51, { roughness: 2.4 })))
export function APlus({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g transform="rotate(-6 50 50)">
        <Ds d={aplusCircle} />
        <text x={50} y={63} textAnchor="middle" fontSize={36} fontWeight={700} fontFamily={HAND} fill="currentColor" stroke="none">
          A+
        </text>
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------------ clock
const clockFace = P(g.circle(50, 52, 54, base(61)))
const clockTicks = [
  P(g.line(50, 29, 50, 34, base(62))),
  P(g.line(50, 70, 50, 75, base(63))),
  P(g.line(27, 52, 32, 52, base(64))),
  P(g.line(68, 52, 73, 52, base(65))),
]
const clockHandH = P(g.line(50, 52, 50, 36, base(66)))
const clockHandM = P(g.line(50, 52, 62, 58, base(67)))
export function Clock({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <Ds d={clockFace} />
      {clockTicks.map((t, i) => (
        <Ds key={i} d={t} />
      ))}
      <g className="anim-vb" style={{ transformOrigin: '50px 52px', animation: 'doodle-spin 240s linear infinite' }}>
        <Ds d={clockHandH} />
      </g>
      <g className="anim-vb" style={{ transformOrigin: '50px 52px', animation: 'doodle-spin 60s steps(60) infinite' }}>
        <Ds d={clockHandM} />
      </g>
      <circle cx={50} cy={52} r={2.4} fill="currentColor" />
      <Eyes x1={43} x2={57} y={66} r={1.9} />
      <Smile x={50} y={70} w={8} />
    </Svg>
  )
}

// ---------------------------------------------------------- grad cap
const capBoard = P(g.polygon([[50, 26], [90, 42], [50, 58], [10, 42]], base(71, { ...hatched, hachureGap: 7, fillWeight: 1 })))
const capHead = P(g.path('M34 54 L34 68 Q50 79 66 68 L66 54', base(72, { roughness: 1.4 })))
const capTassel = P(g.line(90, 42, 90, 62, base(73)))
export function GradCap({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <Ds d={capHead} />
      <Ds d={capBoard} />
      <g className="anim-vb" style={{ transformOrigin: '90px 42px', animation: 'doodle-swing 3.8s cubic-bezier(.37,.05,.63,.95) infinite' }}>
        <Ds d={capTassel} />
        <circle cx={90} cy={65} r={2.8} fill="currentColor" />
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------------ star
const starPts: [number, number][] = Array.from({ length: 10 }, (_, k) => {
  const ang = ((-90 + k * 36) * Math.PI) / 180
  const r = k % 2 === 0 ? 30 : 13
  return [50 + r * Math.cos(ang), 50 + r * Math.sin(ang)] as [number, number]
})
const starBody = P(g.polygon(starPts, base(81, { roughness: 1.2 })))
export function Star({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g transform="rotate(8 50 50)">
        <Ds d={starBody} />
        <Eyes x1={44} x2={56} y={48} r={2} />
        <Smile x={50} y={55} w={10} />
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------------ heart
const heartBody = P(
  g.path('M50 80 C 24 62 20 36 36 30 C 45 27 50 35 50 40 C 50 35 55 27 64 30 C 80 36 76 62 50 80 Z', base(91, { roughness: 1.3 })),
)
export function Heart({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <Ds d={heartBody} />
      <path d="M33 42 q 3 -6 9 -7" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Eyes x1={44} x2={56} y={48} r={2} />
      <Smile x={50} y={55} w={9} />
    </Svg>
  )
}

// ------------------------------------------------------- speech bubble ?!
const bubbleBox = P(g.rectangle(22, 22, 56, 36, base(101, { roughness: 1.4 })))
const bubbleTail = P(g.polygon([[40, 57], [36, 74], [56, 57]], base(102, { roughness: 1.4 })))
export function Bubble({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g transform="rotate(3 50 50)">
        <Ds d={bubbleBox} />
        <Ds d={bubbleTail} />
        <text x={50} y={50} textAnchor="middle" fontSize={30} fontWeight={700} fontFamily={HAND} fill="currentColor" stroke="none">
          ?!
        </text>
      </g>
    </Svg>
  )
}

// ----------------------------------------------------------------- rocket
const rocketBody = P(g.path('M50 8 Q 66 28 64 56 L 36 56 Q 34 28 50 8 Z', base(111, hatched)))
const rocketWindow = P(g.circle(50, 36, 11, base(112)))
const rocketFinL = P(g.polygon([[37, 52], [26, 70], [40, 62]], base(113, hatched)))
const rocketFinR = P(g.polygon([[63, 52], [74, 70], [60, 62]], base(114, hatched)))
const rocketFlame = P(g.path('M43 66 Q 46 76 50 67 Q 54 78 57 66', base(115)))
export function Rocket({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g transform="rotate(15 50 50)">
        <Ds d={rocketFinL} />
        <Ds d={rocketFinR} />
        <Ds d={rocketBody} />
        <Ds d={rocketWindow} />
        <Eyes x1={47} x2={53} y={34} r={1.5} />
        <Smile x={50} y={37.5} w={5} />
        <Ds d={rocketFlame} />
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------- lightbulb
const bulbGlass = P(g.circle(50, 42, 36, base(121, { ...hatched, hachureGap: 7 })))
const bulbBase = P(g.rectangle(43, 63, 14, 12, base(122, { roughness: 1.4 })))
const bulbRay1 = P(g.line(50, 16, 50, 9, base(123)))
const bulbRay2 = P(g.line(28, 24, 23, 18, base(124)))
const bulbRay3 = P(g.line(72, 24, 77, 18, base(125)))
const bulbRay4 = P(g.line(18, 44, 10, 44, base(126)))
const bulbRay5 = P(g.line(82, 44, 90, 44, base(127)))
export function Bulb({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g className="anim-vb" style={{ transformOrigin: '50px 44px', animation: 'doodle-twinkle 2.8s ease-in-out infinite' }}>
        <Ds d={bulbRay1} /><Ds d={bulbRay2} /><Ds d={bulbRay3} /><Ds d={bulbRay4} /><Ds d={bulbRay5} />
      </g>
      <Ds d={bulbGlass} />
      <Ds d={bulbBase} />
      <Eyes x1={44} x2={56} y={40} r={2} />
      <Smile x={50} y={47} w={10} />
    </Svg>
  )
}

// ------------------------------------------------------------------ bell
const bellBody = P(g.path('M50 24 Q 68 30 68 56 L 74 68 L 26 68 L 32 56 Q 32 30 50 24 Z', base(131, { ...hatched, hachureGap: 7 })))
const bellKnob = P(g.circle(50, 21, 7, base(132, { roughness: 1.4 })))
const bellSoundL = P(g.path('M20 40 q -6 6 -2 12', base(133)))
const bellSoundR = P(g.path('M80 40 q 6 6 2 12', base(134)))
export function Bell({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <Ds d={bellSoundL} />
      <Ds d={bellSoundR} />
      <Ds d={bellKnob} />
      <Ds d={bellBody} />
      <g className="anim-vb" style={{ transformOrigin: '50px 64px', animation: 'doodle-clapper 1.4s cubic-bezier(.36,.07,.19,.97) infinite' }}>
        <circle cx={50} cy={74} r={4} fill="currentColor" />
      </g>
      <Eyes x1={44} x2={56} y={48} r={2} />
      <Smile x={50} y={55} w={10} />
    </Svg>
  )
}

// --------------------------------------------------------------- diploma
const diplomaPaper = P(g.rectangle(22, 38, 52, 22, base(141, { ...hatched, hachureGap: 7, fillWeight: 1 })))
const diplomaRoll = P(g.ellipse(24, 49, 12, 23, base(142, { roughness: 1.4 })))
const diplomaRibbon = P(g.rectangle(45, 35, 9, 28, base(143, hatched)))
export function Diploma({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g transform="rotate(-10 50 50)">
        <Ds d={diplomaPaper} />
        <Ds d={diplomaRoll} />
        <Ds d={diplomaRibbon} />
        <Eyes x1={61} x2={68} y={46} r={1.6} />
        <Smile x={64.5} y={50} w={6} />
      </g>
    </Svg>
  )
}

// --------------------------------------------------------------- palette
const paletteBody = P(
  g.path('M50 22 C 70 22 82 36 80 52 C 78 66 66 76 50 76 C 32 76 20 64 22 48 C 24 34 34 22 50 22 Z', base(151, { roughness: 1.5 })),
)
const paletteHole = P(g.circle(64, 60, 9, base(152, { roughness: 1.4 })))
const dot1 = P(g.circle(38, 38, 9, base(153, { fill: '#4A82CC', fillStyle: 'solid', roughness: 1.4 })))
const dot2 = P(g.circle(54, 32, 9, base(154, { fill: '#749430', fillStyle: 'solid', roughness: 1.4 })))
const dot3 = P(g.circle(36, 56, 9, base(155, { fill: '#D668A0', fillStyle: 'solid', roughness: 1.4 })))
export function Palette({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <Ds d={paletteBody} />
      <Ds d={dot1} fillOpacity={0.9} />
      <Ds d={dot2} fillOpacity={0.9} />
      <Ds d={dot3} fillOpacity={0.9} />
      <Ds d={paletteHole} />
    </Svg>
  )
}

// ---------------------------------------------------------------- trophy
const trophyCup = P(g.path('M34 26 L66 26 L64 46 Q 62 58 50 58 Q 38 58 36 46 Z', base(161, { ...hatched, hachureGap: 6 })))
const trophyHandleL = P(g.path('M34 30 Q 22 32 26 42 Q 29 50 38 48', base(162)))
const trophyHandleR = P(g.path('M66 30 Q 78 32 74 42 Q 71 50 62 48', base(163)))
const trophyStem = P(g.line(50, 58, 50, 66, base(164)))
const trophyBase = P(g.rectangle(38, 66, 24, 8, base(165, hatched)))
const trophyStar = P(g.polygon([[50, 33], [52, 39], [58, 39], [53, 43], [55, 49], [50, 45], [45, 49], [47, 43], [42, 39], [48, 39]], base(166, { roughness: 1.2 })))
const trophySpark1 = P(g.line(50, 16, 50, 10, base(167)))
const trophySpark2 = P(g.line(34, 20, 30, 14, base(168)))
const trophySpark3 = P(g.line(66, 20, 70, 14, base(169)))
export function Trophy({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <g className="anim-vb" style={{ transformOrigin: '50px 30px', animation: 'doodle-twinkle 3.6s ease-in-out infinite' }}>
        <Ds d={trophySpark1} /><Ds d={trophySpark2} /><Ds d={trophySpark3} />
      </g>
      <Ds d={trophyHandleL} />
      <Ds d={trophyHandleR} />
      <Ds d={trophyCup} />
      <Ds d={trophyStar} />
      <Ds d={trophyStem} />
      <Ds d={trophyBase} />
    </Svg>
  )
}
