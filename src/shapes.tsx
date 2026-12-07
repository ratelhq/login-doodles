import rough from 'roughjs'
import type { ReactNode } from 'react'

/**
 * Hand-drawn doodles (rough.js, Excalidraw-style wobble). One ink color:
 * everything uses currentColor, the wrapper sets it. Each doodle has small
 * sub-parts with a class (a-*) that the stylesheet animates while the doodle
 * is "awake" (mouse close / tapped).
 * Deterministic seeds keep every doodle identical across renders.
 */

const g = rough.generator()

type O = Record<string, unknown>
const base = (seed: number, extra: O = {}): O => ({
  roughness: 1.5,
  bowing: 1.2,
  stroke: 'currentColor',
  strokeWidth: 2.3,
  seed,
  ...extra,
})
const hatch: O = { fill: 'currentColor', fillStyle: 'hachure', hachureGap: 6, fillWeight: 1, hachureAngle: -40 }

type P = { d: string; stroke?: string; strokeWidth?: number; fill?: string }
const P = (drawable: unknown) => g.toPaths(drawable as never) as P[]

function Ds({ d, o = 1 }: { d: P[]; o?: number }) {
  return (
    <g opacity={o}>
      {d.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.fill && p.fill !== 'none' ? p.fill : 'none'}
          stroke={p.stroke && p.stroke !== 'none' ? p.stroke : 'none'}
          strokeWidth={p.strokeWidth ?? 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
  )
}

const dot = (cx: number, cy: number, r = 2.4) => <circle cx={cx} cy={cy} r={r} fill="currentColor" />
const line = (d: string, w = 2.2) => (
  <path d={d} stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
)

function Svg({ children, vb = '0 0 100 100' }: { children: ReactNode; vb?: string }) {
  return (
    <svg viewBox={vb} className="h-full w-full overflow-visible" fill="none" aria-hidden>
      {children}
    </svg>
  )
}

const HAND = 'Caveat, cursive'

// ------------------------------------------------------------ Sigma blob
const blobBody = P(g.path('M18 72 C 10 44, 28 30, 50 30 C 74 30, 90 48, 84 70 C 80 86, 24 88, 18 72 Z', base(21)))
const blobHatch = P(g.path('M24 70 C 20 52, 32 38, 50 38 C 68 38, 80 52, 77 68 C 70 80, 32 80, 24 70 Z', base(22, { ...hatch, stroke: 'none', hachureGap: 7 })))
const bubble = P(g.path('M44 4 C 62 0, 96 2, 98 16 C 100 30, 74 32, 66 30 L 58 38 L 58 29 C 46 28, 34 24, 36 14 C 36 8, 40 5, 44 4 Z', base(23, { roughness: 1.3, strokeWidth: 2 })))

const capT = P(g.polygon([[30, 36], [56, 25], [84, 36], [56, 47]], base(24, { roughness: 1.1, strokeWidth: 2 })))
const capB = P(g.path('M42 42 L 42 50 C 50 55, 62 55, 70 50 L 70 42', base(25, { roughness: 1, strokeWidth: 2 })))

export function Blob() {
  return (
    <Svg>
      <g className="a-bob">
        <Ds d={blobHatch} o={0.35} />
        <Ds d={blobBody} />
        <g className="a-blink">
          {dot(42, 56, 3.4)}
          {dot(62, 56, 3.4)}
        </g>
        {line('M47 66 Q 52 71 57 66', 2.2)}
        <g color="#a98a9d">
          {line('M33 63 l6 0 M69 63 l6 0', 2.4)}
        </g>
      </g>
      <g className="a-bubble" color="#a98a9d">
        <Ds d={bubble} />
        <text x="67" y="22" textAnchor="middle" fontFamily={HAND} fontSize="17" fontWeight="700" fill="currentColor">
          salut !
        </text>
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ book with glasses
const pageL = P(g.path('M50 32 C 38 25, 22 25, 8 30 L 8 78 C 22 73, 38 73, 50 80 Z', base(31)))
const pageR = P(g.path('M50 32 C 62 25, 78 25, 92 30 L 92 78 C 78 73, 62 73, 50 80 Z', base(32)))
const pageRfill = P(g.path('M52 36 C 62 30, 78 30, 88 34 L 88 72 C 78 69, 62 69, 52 75 Z', base(33, { ...hatch, stroke: 'none', hachureGap: 8 })))
const glassL = P(g.circle(33, 52, 17, base(34, { strokeWidth: 2.1, roughness: 1.1 })))
const glassR = P(g.circle(67, 52, 17, base(35, { strokeWidth: 2.1, roughness: 1.1 })))

export function Book() {
  return (
    <Svg>
      <Ds d={pageRfill} o={0.3} />
      <Ds d={pageL} />
      <Ds d={pageR} />
      {/* the flipping page */}
      <g className="a-flip anim-vb" style={{ transformOrigin: '50px 56px' }}>
        <path d="M50 33 C 62 27, 78 27, 90 31 L 90 76 C 78 71, 62 71, 50 78 Z" fill="#1a1a1a" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {line('M60 46 L 80 45 M60 56 L 80 55 M60 66 L 76 65', 1.8)}
      </g>
      <g color="#a98a9d">
        {line('M64 80 L 64 96 L 69 91 L 74 96 L 74 78', 2.2)}
      </g>
      {line('M26 79 L 22 90 M36 78 L 38 90', 2.4)}
      <g className="a-look" color="#98a383">
        <Ds d={glassL} />
        <Ds d={glassR} />
        {line('M49 49 Q 50 47 51 49', 2)}
        {dot(34, 53, 2.8)}
        {dot(68, 53, 2.8)}
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ tired mug
const mugBody = P(g.path('M22 40 L 27 80 C 28 90, 62 90, 63 80 L 68 40 Z', base(41)))
const mugHatch = P(g.path('M30 46 L 33 78 C 36 83, 54 83, 57 78 L 60 46 Z', base(42, { ...hatch, stroke: 'none', hachureGap: 7 })))
const mugHandle = P(g.path('M68 48 C 90 44, 90 72, 64 72', base(43)))
const mugRim = P(g.ellipse(45, 40, 46, 8, base(44, { roughness: 1.1 })))

export function Mug() {
  return (
    <Svg>
      <g className="a-steam">
        {line('M34 30 C 28 24, 40 18, 34 10', 2)}
        {line('M46 30 C 40 24, 52 18, 46 8', 2)}
        {line('M58 30 C 52 24, 64 18, 58 12', 2)}
      </g>
      <Ds d={mugHatch} o={0.3} />
      <Ds d={mugBody} />
      <Ds d={mugRim} />
      <Ds d={mugHandle} />
      <g color="#98a383">
        <text x="45" y="74" textAnchor="middle" fontFamily={HAND} fontSize="13" fontWeight="700" fill="currentColor" transform="rotate(-3 45 70)">
          lundi...
        </text>
      </g>
      <g className="a-droop">
        {line('M33 56 Q 37 60 41 56', 2.2)}
        {line('M50 56 Q 54 60 58 56', 2.2)}
      </g>
      {line('M20 92 L 70 92', 2)}
    </Svg>
  )
}

// ------------------------------------------------------------ panicking alarm clock
const clockFace = P(g.circle(50, 56, 56, base(51)))
const bellL = P(g.path('M16 30 C 12 14, 28 6, 38 12', base(52)))
const bellR = P(g.path('M84 30 C 88 14, 72 6, 62 12', base(53)))

export function Alarm() {
  return (
    <Svg>
      <g className="a-shake">
        <Ds d={bellL} />
        <Ds d={bellR} />
        {line('M50 26 L 50 20 M44 20 L 56 20', 2.2)}
        <Ds d={clockFace} />
        {line('M26 87 L 18 96 M74 87 L 82 96', 2.4)}
        {/* ticks */}
        {line('M50 36 L 50 40 M50 72 L 50 76 M30 56 L 34 56 M66 56 L 70 56', 2)}
        {/* hands: it is 7:59 */}
        <g className="a-hand anim-vb" style={{ transformOrigin: '50px 56px' }}>
          {line('M50 56 L 50 42', 2.6)}
        </g>
        {line('M50 56 L 61 63', 2.6)}
        {dot(50, 56, 2.6)}
      </g>
      <g color="#a98a9d">
        {line('M2 50 L 10 50 M0 60 L 8 60 M3 70 L 10 70', 2.2)}
      </g>
      <g className="a-sweat" color="#8499b3">
        <path d="M91 40 C 87 46, 86 50, 91 53 C 96 50, 95 46, 91 40 Z" stroke="currentColor" strokeWidth={2} fill="none" strokeLinejoin="round" />
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ calendar, days crossed off
const calBox = P(g.rectangle(10, 20, 80, 68, base(61, { roughness: 1.3 })))
const calHead = P(g.rectangle(10, 20, 80, 16, base(62, { ...hatch, hachureGap: 4.5, roughness: 1.2 })))
const calCircle = P(g.ellipse(76, 71, 17, 15, base(63, { roughness: 1.4, strokeWidth: 2.3 })))

export function Calendar() {
  const crosses = [
    [22, 49], [38, 49], [54, 49], [70, 49],
    [22, 61], [38, 61], [54, 61],
  ]
  return (
    <Svg>
      <Ds d={calBox} />
      <Ds d={calHead} o={0.55} />
      {line('M28 10 L 28 26 M72 10 L 72 26', 2.8)}
      {crosses.map(([x, y]) => (
        <g key={`${x}-${y}`}>{line(`M${x - 4} ${y - 4} L ${x + 4} ${y + 4} M${x + 4} ${y - 4} L ${x - 4} ${y + 4}`, 1.8)}</g>
      ))}
      {line('M70 61 L 82 61', 1.8)}
      <g className="a-circle" color="#a98a9d">
        <Ds d={calCircle} />
      </g>
      <text x="76" y="77" style={{ fill: '#a98a9d' }} textAnchor="middle" fontFamily={HAND} fontSize="22" fontWeight="700" fill="currentColor">
        !
      </text>
    </Svg>
  )
}

// ------------------------------------------------------------ graduation cap
const capTop = P(g.polygon([[50, 22], [96, 40], [50, 58], [4, 40]], base(71, { roughness: 1.3 })))
const capTopFill = P(g.polygon([[50, 30], [80, 40], [50, 51], [22, 40]], base(72, { ...hatch, stroke: 'none', hachureGap: 5 })))
const capBase = P(g.path('M26 50 L 26 68 C 40 80, 62 80, 74 68 L 74 50', base(73)))

export function Cap() {
  return (
    <Svg>
      <g className="a-hop">
        <Ds d={capBase} />
        <Ds d={capTopFill} o={0.4} />
        <Ds d={capTop} />
        <g className="a-tassel anim-vb" style={{ transformOrigin: '50px 40px' }}>
          {line('M50 40 L 84 47 L 84 68', 2)}
          {line('M84 68 L 84 80 M80 80 L 88 80', 3)}
        </g>
        {dot(50, 40, 2.4)}
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ idea bulb
const bulb = P(g.path('M36 64 C 22 52, 24 22, 50 20 C 76 22, 78 52, 64 64 L 64 72 L 36 72 Z', base(81)))
const bulbHatch = P(g.path('M40 36 C 44 28, 56 28, 60 36 C 62 46, 58 56, 54 62 L 46 62 C 42 56, 38 46, 40 36 Z', base(82, { ...hatch, stroke: 'none', hachureGap: 6 })))

export function Bulb() {
  return (
    <Svg>
      <g className="a-rays">
        {line('M50 4 L 50 10 M20 14 L 25 19 M80 14 L 75 19 M8 40 L 14 40 M92 40 L 86 40', 2.2)}
      </g>
      <Ds d={bulbHatch} o={0.3} />
      <Ds d={bulb} />
      {line('M38 78 L 62 78 M40 85 L 60 85 M45 92 L 55 92', 2.4)}
      <g className="a-wink">
        {dot(42, 46, 2.8)}
        {line('M55 46 L 62 45', 2.4)}
      </g>
      {line('M44 56 Q 50 61 56 56', 2.2)}
      <g color="#a98a9d">
        {line('M78 66 l0 10 M73 71 l10 0', 2.2)}
        {line('M20 70 l0 7 M16.5 73.5 l7 0', 2)}
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ sleepy pencil
const pBody = P(g.rectangle(22, 40, 50, 22, base(91, { roughness: 1.2 })))
const pBodyFill = P(g.rectangle(22, 40, 50, 22, base(92, { ...hatch, stroke: 'none', hachureGap: 7 })))
const pTip = P(g.polygon([[72, 40], [72, 62], [94, 51]], base(93, { roughness: 1.2 })))
const pEraser = P(g.rectangle(8, 40, 14, 22, base(94, { roughness: 1.2 })))

export function Pencil() {
  return (
    <Svg>
      <g transform="rotate(-18 50 50)">
        <Ds d={pBodyFill} o={0.25} />
        <Ds d={pBody} />
        <Ds d={pTip} />
        <Ds d={pEraser} />
        {line('M86 51 L 94 51', 3.4)}
        {line('M33 51 Q 37 54 41 51', 2.1)}
        {line('M51 51 Q 55 54 59 51', 2.1)}
        {line('M42 58 Q 46 56 50 58', 2)}
      </g>
      <g color="#a98a9d" transform="rotate(-18 50 50)">
        {line('M10 42 C 6 24, 22 14, 36 16 C 30 22, 28 32, 30 40', 2.2)}
        {dot(36, 16, 3.6)}
        {line('M8 41 L 32 40', 2.6)}
      </g>
      <g className="a-zzz" color="#8499b3">
        <text x="62" y="30" fontFamily={HAND} fontSize="22" fontWeight="700" fill="currentColor">
          z
        </text>
        <text x="74" y="16" fontFamily={HAND} fontSize="17" fontWeight="700" fill="currentColor">
          z
        </text>
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ folder with peeking eyes (Files)
const folder = P(g.path('M10 36 L 38 36 L 46 44 L 90 44 L 90 84 L 10 84 Z', base(101, { roughness: 1.3 })))
const folderFill = P(g.path('M14 58 L 86 58 L 86 80 L 14 80 Z', base(102, { ...hatch, stroke: 'none', hachureGap: 7 })))
const eyeL = P(g.circle(60, 32, 14, base(103, { roughness: 0.9, strokeWidth: 2 })))
const eyeR = P(g.circle(78, 32, 14, base(104, { roughness: 0.9, strokeWidth: 2 })))

export function Folder() {
  return (
    <Svg>
      <g className="a-look">
        <Ds d={eyeL} />
        <Ds d={eyeR} />
        {dot(61, 33, 3)}
        {dot(79, 33, 3)}
      </g>
      <Ds d={folderFill} o={0.25} />
      <path d="M10 37 L 38 37 L 46 45 L 90 45 L 90 84 L 10 84 Z" fill="#1a1a1a" fillOpacity={0.92} stroke="none" />
      <Ds d={folder} />
      {line('M10 56 L 90 56', 2)}
    </Svg>
  )
}

// ------------------------------------------------------------ headphones (recordings)
const band = P(g.path('M20 62 C 16 14, 84 14, 80 62', base(111)))
const cupL = P(g.rectangle(12, 56, 17, 28, base(112, { roughness: 1.2 })))
const cupR = P(g.rectangle(71, 56, 17, 28, base(113, { roughness: 1.2 })))
const cupFill = P(g.rectangle(14, 60, 13, 20, base(114, { ...hatch, stroke: 'none', hachureGap: 5 })))
const cupFill2 = P(g.rectangle(73, 60, 13, 20, base(115, { ...hatch, stroke: 'none', hachureGap: 5 })))

export function Phones() {
  return (
    <Svg>
      <g className="a-bob">
        <Ds d={band} />
        <Ds d={cupFill} o={0.4} />
        <Ds d={cupFill2} o={0.4} />
        <Ds d={cupL} />
        <Ds d={cupR} />
      </g>
      <g className="a-zzz">
        {line('M44 78 L 44 50 L 60 46 L 60 72', 2.2)}
        <ellipse cx="40" cy="79" rx="5" ry="3.6" fill="currentColor" />
        <ellipse cx="56" cy="73" rx="5" ry="3.6" fill="currentColor" />
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ exam paper with a smug A+
const sheet = P(g.path('M22 10 L 66 10 L 80 24 L 80 90 L 22 90 Z', base(121, { roughness: 1.3 })))
const aCircle = P(g.ellipse(50, 44, 40, 28, base(122, { roughness: 1.5 })))

export function Exam() {
  return (
    <Svg>
      <Ds d={sheet} />
      {line('M66 10 L 66 24 L 80 24', 2)}
      <text x="50" y="53" textAnchor="middle" fontFamily={HAND} fontSize="30" fontWeight="700" fill="currentColor" transform="rotate(-8 50 44)">
        A+
      </text>
      <g className="a-circle">
        <Ds d={aCircle} />
      </g>
      {line('M32 68 L 70 68 M32 76 L 58 76', 2)}
      <g className="a-bob">{line('M70 78 Q 74 82 78 78', 2)}</g>
    </Svg>
  )
}

// ------------------------------------------------------------ Sigma quiz flashcard
const cardBack = P(g.rectangle(18, 26, 70, 52, base(131, { roughness: 1.3 })))
const cardFront = P(g.rectangle(10, 20, 70, 52, base(132, { roughness: 1.3 })))

export function Quiz() {
  return (
    <Svg>
      <g transform="rotate(7 50 50)">
        <Ds d={cardBack} o={0.6} />
      </g>
      <g className="a-bubble">
        <path d="M10 20 L 80 20 L 80 72 L 10 72 Z" fill="#1a1a1a" stroke="none" />
        <Ds d={cardFront} />
        <text x="45" y="62" textAnchor="middle" fontFamily={HAND} fontSize="46" fontWeight="700" fill="currentColor">
          ?
        </text>
      </g>
      <g className="a-rays">{line('M88 12 l0 10 M83 17 l10 0', 2.2)}</g>
    </Svg>
  )
}

// ------------------------------------------------------------ paper plane (ShareIt)
const plane = P(g.polygon([[34, 52], [92, 18], [62, 84], [52, 62]], base(141, { roughness: 1.2 })))

export function Plane() {
  return (
    <Svg>
      <path d="M6 88 C 8 64, 28 80, 24 62" stroke="currentColor" strokeWidth={2} strokeDasharray="1 7" strokeLinecap="round" fill="none" />
      <g className="a-hop">
        <Ds d={plane} />
        {line('M52 62 L 92 18 M52 62 L 56 76', 2)}
      </g>
    </Svg>
  )
}

// ------------------------------------------------------------ calculator with a face
const calc = P(g.rectangle(22, 8, 56, 84, base(151, { roughness: 1.2 })))
const screen = P(g.rectangle(30, 16, 40, 22, base(152, { roughness: 1, strokeWidth: 2 })))

export function Calc() {
  const keys = [[36, 52], [50, 52], [64, 52], [36, 66], [50, 66], [64, 66], [36, 80], [50, 80]]
  return (
    <Svg>
      <Ds d={calc} />
      <Ds d={screen} />
      <g className="a-blink">
        {dot(42, 25, 2.6)}
        {dot(58, 25, 2.6)}
      </g>
      {line('M46 32 Q 50 35 54 32', 2)}
      {keys.map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={3.6} stroke="currentColor" strokeWidth={1.8} fill="none" />
      ))}
      {line('M60 77 L 68 77 M60 83 L 68 83', 2)}
    </Svg>
  )
}

export const DOODLES = { Blob, Book, Mug, Alarm, Calendar, Cap, Bulb, Pencil, Folder, Phones, Exam, Quiz, Plane, Calc } as const
export type DoodleName = keyof typeof DOODLES
