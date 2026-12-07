import { motion } from 'framer-motion'

/**
 * Minimal login card floating over the doodle paper.
 * Inspired by the classorganizer.online login (same content: email, password,
 * sign in) but restyled to the hand-drawn paper aesthetic - wobbly borders,
 * hard offset shadow, Caveat handwriting for the human bits.
 * The card sits at z-50: doodles stay visible and draggable in the free
 * areas, and slide under the card when dragged across it.
 */

// wobbly-corner trick: uneven border radii read as a hand-drawn outline
// desktop: full wobbly card; mobile: bottom sheet with a wobbly top edge
const hand = 'rounded-t-[42px_20px] border-b-0 sm:rounded-[255px_15px_225px_15px/15px_225px_15px_255px] sm:border-b-2'
const handSm = 'rounded-[18px_6px_20px_6px/6px_18px_6px_20px]'

export default function LoginCard() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <motion.div
        className="pointer-events-auto w-full sm:w-[352px] sm:max-w-[92vw]"
        initial={{ opacity: 0, scale: 0.85, y: 120, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotate: -0.6 }}
        transition={{ type: 'spring', stiffness: 70, damping: 15, delay: 0.9 }}
        whileHover={{ rotate: 0 }}
      >
        <form
          onSubmit={(e) => e.preventDefault()}
          className={`${hand} border-2 border-neutral-700/70 bg-[#fffdf8] px-7 pb-7 pt-3 shadow-[4px_5px_0_rgba(30,30,30,0.14)] dark:border-neutral-300/50 dark:bg-[#232323] dark:shadow-[4px_5px_0_rgba(0,0,0,0.45)] sm:pt-6`}
        >
          {/* drag handle: bottom-sheet affordance on phones */}
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-neutral-300 dark:bg-neutral-600 sm:hidden" />
          <h1 className="font-hand text-[34px] leading-none text-neutral-800 dark:text-neutral-100">
            Class Organizer
          </h1>
          <svg viewBox="0 0 120 8" className="mt-1 h-2 w-28" aria-hidden>
            <path
              d="M3 5 Q 30 1 60 5 T 117 4"
              stroke="#749430"
              strokeWidth={2.4}
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <p className="font-hand mt-2 text-lg text-neutral-500 dark:text-neutral-400">
            welcome back - the doodles missed you
          </p>

          <label className="font-hand mt-5 block text-lg text-neutral-600 dark:text-neutral-300" htmlFor="demo-email">
            email
          </label>
          <input
            id="demo-email"
            type="email"
            placeholder="you@class.school"
            autoComplete="email"
            className={`${handSm} mt-1 w-full border-2 border-neutral-400/70 bg-white/70 px-3 py-2 text-[15px] text-neutral-800 outline-none transition-colors placeholder:text-neutral-400 focus:border-[#4A82CC] dark:border-neutral-500/60 dark:bg-[#1c1c1c] dark:text-neutral-100 dark:placeholder:text-neutral-500`}
          />

          <label className="font-hand mt-4 block text-lg text-neutral-600 dark:text-neutral-300" htmlFor="demo-password">
            password
          </label>
          <input
            id="demo-password"
            type="password"
            placeholder="shhh..."
            autoComplete="current-password"
            className={`${handSm} mt-1 w-full border-2 border-neutral-400/70 bg-white/70 px-3 py-2 text-[15px] text-neutral-800 outline-none transition-colors placeholder:text-neutral-400 focus:border-[#4A82CC] dark:border-neutral-500/60 dark:bg-[#1c1c1c] dark:text-neutral-100 dark:placeholder:text-neutral-500`}
          />

          <button
            type="submit"
            className={`${handSm} mt-5 w-full border-2 border-[#33619b] bg-[#4A82CC] py-2.5 text-[16px] font-semibold text-white shadow-[2px_3px_0_rgba(30,30,30,0.18)] transition-transform duration-150 hover:-rotate-1 hover:scale-[1.02] active:translate-y-0.5 active:shadow-none dark:border-[#7ea6d8] dark:bg-[#3e6fae]`}
          >
            Sign in
          </button>

          <div className="mt-4 flex items-center justify-between text-[13px]">
            <a href="#" onClick={(e) => e.preventDefault()} className="text-[#749430] underline decoration-wavy underline-offset-2 dark:text-[#A8BC76]">
              forgot password?
            </a>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-[#D668A0] underline decoration-wavy underline-offset-2 dark:text-[#F0A4CC]">
              new here? join the class
            </a>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
