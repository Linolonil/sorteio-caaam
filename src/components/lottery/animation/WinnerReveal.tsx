
"use client"

import {
  motion,
  useReducedMotion,
} from "framer-motion"

interface WinnerRevealProps {
  number: number
  digits: number
}

export function WinnerReveal({
  number,
  digits,
}: WinnerRevealProps) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={{
        scale: reducedMotion ? 1 : 0.8,
        opacity: 0,
      }}
      animate={{
        scale: reducedMotion ? 1 : [0.8, 1.08, 1],
        opacity: 1,
      }}
      transition={{
        duration: reducedMotion ? 0.15 : 0.8,
        ease: "easeOut",
      }}
      className="
        absolute inset-[15%]
        rounded-full
        flex flex-col
        items-center justify-center
        border border-[#f8e7b2]
        bg-[radial-gradient(circle_at_30%_20%,#fff1bf,#d4b36b_55%,#a17a37)]
        shadow-[0_0_60px_rgba(212,175,55,0.35)]
      "
    >
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reducedMotion ? 0 : 0.2 }}
        className="
          text-[#725320]
          uppercase
          tracking-[0.2em]
          font-semibold
          text-[clamp(0.55rem,2cqw,1.1rem)]
        "
      >
        Contemplado
      </motion.span>

      <span
        className="
          font-mono font-black
          tabular-nums leading-none
          text-[#0A2240]
          drop-shadow-sm
        "
        style={{
          fontSize: `clamp(1.5rem, ${85 / digits}cqw, 10rem)`,
        }}
      >
        {String(number).padStart(digits, "0")}
      </span>

      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reducedMotion ? 0 : 0.4 }}
        className="
          mt-2 text-[#725320]
          font-medium
          text-[clamp(0.5rem,2cqw,1rem)]
        "
      >
        Parabéns!
      </motion.span>
    </motion.div>
  )
}
